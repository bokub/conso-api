import * as qs from 'qs';
import { z } from 'zod';
import { getAPIToken } from '../../lib/token';
import { legacyDataPoints, synchronousDataPoints } from '../../lib/url';
import { isTokenValid } from '../../lib/auth';
import { Env } from '../../lib/env';
import type { RequestData } from './_middleware';

function isLegacyDataType(type: string): boolean {
  return legacyDataPoints.some((dataPoint) => dataPoint === type);
}

const schema = z.object({
  type: z.enum([...synchronousDataPoints]),
  pointId: z.string().length(14),
  dateDebut: z.string().regex(/20[0-9]{2}-[0-9]{2}-[0-9]{2}/),
  dateFin: z.string().regex(/20[0-9]{2}-[0-9]{2}-[0-9]{2}/),
  mesuresPas: z.enum(['P1D', 'P1M']).optional(),
  grandeurPhysique: z.enum(['PMA', 'TOUT']).optional(),
});

export const onRequest: PagesFunction<Env, string, RequestData> = async ({ request: req, params, env, data }) => {
  const { logger } = data;
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
    });
  }
  if (req.method !== 'GET') {
    return Response.json({ status: 405, message: 'Seule la méthode GET est autorisée' }, { status: 405 });
  }
  if (isLegacyDataType(params.type.toString())) {
    const userAgent = req.headers.get('User-Agent') ?? '';
    let message: string;
    if (userAgent.startsWith('ha-linky/')) {
      message =
        "Mettez à jour HA Linky vers la version 1.9.0 ou supérieure. Plus d'infos: https://conso.boris.sh/migration-2026";
    } else if (userAgent.startsWith('@bokub/linky')) {
      message =
        "Mettez à jour le module npm linky vers la version 3.0.0 ou supérieure. Plus d'infos: https://conso.boris.sh/migration-2026";
    } else {
      message = "Cette API a été coupée par Enedis. Plus d'infos: https://conso.boris.sh/migration-2026";
    }
    return Response.json({ status: 404, message }, { status: 404 });
  }

  const { BASE_URL, JWT_SECRET } = env;
  const { searchParams } = new URL(req.url);

  // Validate input
  const input = schema.safeParse({
    type: params.type,
    pointId: searchParams.get('pointId') ?? searchParams.get('prm'),
    dateDebut: searchParams.get('dateDebut') ?? searchParams.get('start'),
    dateFin: searchParams.get('dateFin') ?? searchParams.get('end'),
    mesuresPas: searchParams.get('mesuresPas') ?? undefined,
    grandeurPhysique: searchParams.get('grandeurPhysique') ?? undefined,
  });

  if (input.success === false) {
    return Response.json(
      {
        status: 400,
        message: 'Paramètres invalides',
        error: input.error,
      },
      { status: 400 }
    );
  }

  const { type, pointId, dateDebut, dateFin, mesuresPas, grandeurPhysique } = input.data;

  // Validate user token
  const authHeader = req.headers.get('Authorization');
  const userToken = authHeader?.split(' ')[1];
  if (!userToken) {
    return Response.json(
      { status: 400, message: "Le header 'Authorization' est manquant ou invalide" },
      { status: 400 }
    );
  }
  if (!(await isTokenValid(userToken, pointId, JWT_SECRET))) {
    return Response.json(
      { status: 401, message: "Votre token est invalide ou ne permet pas d'accéder à ce PRM" },
      { status: 401 }
    );
  }

  // Get Enedis token
  let apiToken: string;
  try {
    apiToken = await getAPIToken(env, logger);
  } catch (e) {
    logger.error(e instanceof Error ? e : String(e), { message: 'cannot refresh token' });
    return Response.json(
      { status: 500, message: 'Impossible de rafraîchir le token. Réessayez plus tard' },
      { status: 500 }
    );
  }

  // Fetch data
  try {
    const requestURL = `${BASE_URL}/mesure_synchrone_auto/v2/${type}`;
    const query: Record<string, string | undefined> = {
      pointId,
      dateDebut,
      dateFin,
      ...(type === 'puissance_conso_max_quotidienne' && {
        mesuresPas: mesuresPas ?? 'P1D',
        grandeurPhysique: grandeurPhysique ?? 'PMA',
      }),
    };

    const response = await fetch(`${requestURL}?${qs.stringify(query)}`, {
      headers: {
        Accept: 'application/json',
        Authorization: 'Bearer ' + apiToken,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      let responseError: string | Record<string, any> = await response.text();
      try {
        responseError = JSON.parse(responseError);
      } catch (e) {
        // do nothing, keep responseError as text
      }

      return Response.json(
        {
          status: response.status,
          message: 'The Enedis API returned an error',
          error: responseError,
        },
        { status: response.status }
      );
    }

    const data: unknown = await response.json();
    return Response.json(data);
  } catch (e) {
    logger.error(e instanceof Error ? e : String(e), { message: 'cannot call Enedis' });
    return Response.json({ status: 500, message: 'Erreur inconnue. Réessayez plus tard' }, { status: 500 });
  }
};

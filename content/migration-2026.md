# Migration 2026

Le 28 septembre 2026, Enedis a sorti une nouvelle API _Mesure synchrone V2_ pour récupérer vos données de consommation et de production, en remplacement de l'ancienne API _Metering data V5_.

Enedis a coupé l'accès à l'ancienne API le 26 novembre 2026. Depuis cette date, les appels à l'ancienne API renvoient une erreur `404`.

Pour continuer à récupérer vos données avec Conso API, mettez à jour vos appels en utilisant les nouveaux types et noms de paramètres décrits ci-dessous.

## Types de données

Remplacez les types _Metering data V5_ par leur équivalent dans l'API _Mesure synchrone V2_ :

| Ancien type              | Nouveau type                      |
| ------------------------ | --------------------------------- |
| `daily_consumption`      | `consommation_quotidienne`        |
| `consumption_load_curve` | `courbe_de_charge_consommation`   |
| `consumption_max_power`  | `puissance_conso_max_quotidienne` |
| `daily_production`       | `production_quotidienne`          |
| `production_load_curve`  | `courbe_de_charge_production`     |

L'API v2 propose également les types `index_consommation` et `index_production`, qui n'ont pas d'équivalent direct parmi les anciens types.

Pour `puissance_conso_max_quotidienne`, les paramètres `mesuresPas` (`P1D` ou `P1M`) et `grandeurPhysique` (`PMA` ou `TOUT`) sont facultatifs. Par défaut, Conso API utilise `P1D` et `PMA`.

## Paramètres

Renommez les paramètres de la requête comme suit :

| Ancien nom | Nouveau nom |
| ---------- | ----------- |
| `prm`      | `pointId`   |
| `start`    | `dateDebut` |
| `end`      | `dateFin`   |

## Exemple

Avant :

```bash
curl 'https://conso.boris.sh/api/daily_consumption?prm=12345678901234&start=2026-09-01&end=2026-10-01' \
  -H 'Authorization: Bearer VOTRE_TOKEN'
```

Après :

```bash
curl 'https://conso.boris.sh/api/consommation_quotidienne?pointId=12345678901234&dateDebut=2026-09-01&dateFin=2026-10-01' \
  -H 'Authorization: Bearer VOTRE_TOKEN'
```

Le format de la réponse a changé et n'est plus du tout le même que celui de l'ancienne API. Testez le nouveau format directement sur la page [exemples](/exemples).

Consultez la [documentation de l'API](/documentation) pour la liste complète des types et paramètres.

# ⚡ Conso API

> La passerelle open-source pour accéder à vos données Linky

<div align="center"><img width="700" alt="curl screenshot" src="https://github.com/user-attachments/assets/b8876e96-e83c-419b-9c76-a86739393f32" /></div> 

**Conso API** est un service **gratuit** et open-source permettant à tous les particuliers d'accéder aux données de consommation et production de leur compteur Linky.

#### Pour commencer à utiliser Conso API, rendez-vous sur [conso.boris.sh](https://conso.boris.sh) !

Si le consentement échoue, vous pouvez essayer de résilier l'accès existant de Conso API depuis la page [partage de mes données avec des tiers](https://mon-compte-particulier.enedis.fr/partage-donnees-tiers), puis de redonner votre autorisation.

> **Migration 2026 :** Enedis a coupé ses anciennes API legacy fin novembre 2026. Les appels utilisant les anciens types renvoient désormais une erreur 404. [Consultez le guide de migration](https://conso.boris.sh/migration-2026) pour adapter vos requêtes.

## Comment utiliser Conso API ?

Vous pouvez récupérer les données de Conso API de plusieurs façons différentes :

- Directement via l'API (plus d'informations dans la [documentation de l'API](https://conso.boris.sh/documentation))
- Via un outil en ligne de commande tel que [@bokub/linky](https://github.com/bokub/linky#readme)
- Avec l'add-on pour Home Assistant [HA Linky](https://github.com/bokub/ha-linky#readme)
- Dans vos propres programmes Node.js via la librairie [@bokub/linky](https://github.com/bokub/linky#readme)

Conso API remplace l'ancien service [conso.vercel.app](https://conso.vercel.app/), qui ne fonctionne plus depuis le 17 septembre 2023 suite à la fermeture de certaines APIs d'Enedis

## Pourquoi utiliser ce service ?

Les données de votre compteur Linky récupérées tous les jours peuvent être consultées directement sur [votre espace client Enedis](https://mon-compte-client.enedis.fr/).

Enedis propose également des APIs, mais celles-ci **ne sont ouvertes qu'aux entreprises** ayant signé un contrat chez eux. Conso API fait donc office d'entreprise intermédiaire afin de vous donner accès à l'API d'authentification _"Token V3"_ et à l'API _"Mesure synchrone v2"_ d'Enedis.

## Mes données sont-elles en sécurité ?

**Oui**, Conso API a été conçu avec la volonté de garantir une sécurité **maximale** à vos données et votre vie privée. Pour respecter cette volonté :

- Conso API est 100% [**open-source**](https://github.com/bokub/conso-api#readme)
- Toutes les données transitent exclusivement sur des serveurs européens
- Conso API n'utilise aucune base de donnée, et ne peut donc **rien** stocker

## Bon à savoir

### Disponibilité des données

Les données sont envoyées **une fois par jour** par les compteurs Linky. Cela ne sert **à rien** de demander plusieurs fois les mêmes données dans la même journée : **elles n’auront pas changé** !

Les données d’une journée ne sont **pas** accessibles en temps réel, il faut attendre le **lendemain de leur mesure**, en général vers 8h, parfois une ou deux heures plus tard. Il est donc **inutile** de lancer une requête à 23h30 ou à 1h du matin en espérant avoir des données fraîches.

Si les données d'une journée ne sont pas encore présentes le lendemain de la mesure à 10h, il est très probable qu’elles soient alors livrées le sur-lendemain vers 8h.

### Limites d'appels

Les quotas suivants sont fixés par Enedis. Ils sont partagés par tous les utilisateurs du service Conso API.

- Maximum de 5 requêtes par seconde
- Maximum de 10 000 requêtes par heure

Même si ces quotas peuvent sembler élevés, le serveur de Conso API est limité en ressources, et ne pourra rester gratuit que si tous les utilisateurs se comportent raisonnablement.

### Configuration

Pour que la collecte de données via Conso API soit possible, il est nécessaire d'activer l'enregistrement et la collecte de vos consommations par Enedis.

Pour cela, rendez-vous sur la page [**Enregistrement et collecte de mes données**](https://mon-compte-particulier.enedis.fr/enregistrement-collecte-donnees) de votre compte Enedis et activez **"Enregistrement de la consommation horaire"** ainsi que **"Collecte de ma consommation horaire"**.

Une absence d'activation de ces services provoquera une réponse invalide d'Enedis sous la forme suivante:

```
{
  "status": 404,
  "message": "The Enedis API returned an error",
  "error": {
    "error": "no_data_found",
    "error_description": "no measure found for this usage point"
  }
}
```

### Conseils d'utilisation

Afin d'éviter les appels inutiles, je vous conseille d'effectuer une seule requête par jour, entre 6h et 10h, à un horaire pas trop précis : si vous choisissez _9:00:00_ et que tout le monde fait comme vous, votre requête sera bloquée à cause du quota expliqué plus haut. À _8:34:45_ ? Beaucoup moins probable.

Si la requête ne remonte aucune donnée, vous pouvez réessayer en début d'après-midi. Toujours rien ? Laissez tomber et attendez un jour de plus.

Dans tous les cas, ne soyez pas égoïste et **évitez toute requête non nécessaire**.

Si vous souhaitez récupérer un gros volume de données (tout votre historique de consommation par exemple), utilisez plutôt mon extension [Conso downloader](https://github.com/bokub/conso-downloader?tab=readme-ov-file)

> [!IMPORTANT]  
> Tout abus pourra conduire à un **blocage de votre adresse IP** sans aucun avertissement préalable.
>
> Si votre IP se retrouve bloquée, sachez qu'il ne s'agit pas d'une erreur, mais bien la conséquence d'un abus significatif de votre part.
>
> Il est inutile de me contacter pour réclamer un déblocage, je préfère consacrer mon temps à améliorer le service pour les utilisateurs respectueux de mon travail.
>
> Lisez la page [blocage par IP](https://github.com/bokub/conso-api/blob/master/content/blocage-ip.md) pour plus d'informations.

## Vous avez d'autres questions ?

Pour signaler un bug ou demander une fonctionnalité, n'hésitez pas à ouvrir une [nouvelle issue sur GitHub](https://github.com/bokub/conso-api/issues).

Pour poser une question ou simplement pour discuter, rendez-vous sur l'espace [GitHub discussions](https://github.com/bokub/conso-api/discussions) !

Dans tous les cas, n'essayez pas de me contacter via mon site web `cv.boris.sh` ou mon compte LinkedIn, réservés exclusivement à des demandes **professionnelles**. Toute demande d'aide reçue ailleurs que sur GitHub sera ignorée.

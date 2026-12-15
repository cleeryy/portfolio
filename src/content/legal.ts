import type { Bi } from '../lib/i18n'
import { fr } from '../lib/typo'

/* ============================================================================
   legal.ts — the two legal pages
   ----------------------------------------------------------------------------
   Mentions légales (LCEN, art. 6-III) and politique de confidentialité (RGPD).
   Facts only: the site is a personal, non-commercial portfolio, self-hosted at
   home on a Proxmox cluster in Toulouse, delivered and measured through
   Cloudflare, with no form, no account and no advertising cookie.

   French is the authoritative version; the English text is a courtesy
   translation and says so. No em dashes, no invented company, no made-up
   retention period: where the exact duration is not fixed, the text says the
   logs rotate automatically and are kept only as long as security needs them.
   ========================================================================== */

export type LegalDocId = 'legal' | 'privacy'

export type LegalBlock = {
  /** Small mono label, printed in parentheses: `(éditeur)`. */
  label: Bi
  paragraphs: Bi[]
  list?: Bi[]
}

export type LegalDoc = {
  id: LegalDocId
  path: string
  label: Bi
  title: Bi
  lead: Bi
  updated: Bi
  sections: LegalBlock[]
  back: Bi
  backHref: string
  other: { label: Bi; href: string }
  notice: Bi
}

const UPDATED: Bi = {
  en: 'Last updated: December 2026',
  fr: 'Dernière mise à jour\u00a0: décembre 2026',
}

const EMAIL = 'clery.arqueferradou@gmail.com'

export const legalDocs: Record<LegalDocId, LegalDoc> = {
  legal: {
    id: 'legal',
    path: '/mentions-legales',
    label: { en: 'legal notice', fr: 'mentions légales' },
    title: { en: 'Legal notice', fr: fr('Mentions légales') },
    lead: {
      en: 'Who publishes this site, who hosts it, and who owns what is on it.',
      fr: fr('Qui édite ce site, qui l’héberge, et à qui appartiennent les choses qu’on y voit.'),
    },
    updated: UPDATED,
    back: { en: 'back to the site', fr: fr('retour au site') },
    backHref: '/',
    other: { label: { en: 'privacy policy', fr: fr('politique de confidentialité') }, href: '/confidentialite' },
    notice: {
      en: 'The French version of this page is the authoritative one.',
      fr: fr('La version française de cette page fait foi.'),
    },
    sections: [
      {
        label: { en: 'publisher', fr: fr('éditeur') },
        paragraphs: [
          {
            en: 'This is a personal site published by Cléry Arque-Ferradou, a private individual based in Toulouse, France.',
            fr: fr('Ce site est un site personnel édité par Cléry Arque-Ferradou, personne physique, domicilié à Toulouse, France.'),
          },
          {
            en: 'Publication director: Cléry Arque-Ferradou. Contact: ' + EMAIL + '.',
            fr: fr('Directeur de la publication\u00a0: Cléry Arque-Ferradou. Contact\u00a0: ' + EMAIL + '.'),
          },
          {
            en: 'The site is personal and carries no commercial activity.',
            fr: fr('Le site est personnel et sans activité commerciale.'),
          },
        ],
      },
      {
        label: { en: 'hosting and delivery', fr: fr('hébergement et diffusion') },
        paragraphs: [
          {
            en: 'The site runs on a self-hosted personal infrastructure (Proxmox servers) in Toulouse, France. The publisher is therefore his own host within the meaning of article 6 of the French law on confidence in the digital economy.',
            fr: fr('Le site est hébergé sur une infrastructure personnelle auto-hébergée (serveurs Proxmox), à Toulouse, France. L’éditeur est donc son propre hébergeur au sens de l’article 6 de la loi pour la confiance dans l’économie numérique.'),
          },
          {
            en: 'Delivery goes through the network of Cloudflare, Inc., 101 Townsend Street, San Francisco, California 94107, United States, which provides the proxy, bot protection and aggregated audience measurement.',
            fr: fr('La diffusion passe par le réseau de Cloudflare, Inc., 101 Townsend Street, San Francisco, Californie 94107, États-Unis, qui assure le proxy, la protection contre les robots et une mesure d’audience agrégée.'),
          },
        ],
      },
      {
        label: { en: 'intellectual property', fr: fr('propriété intellectuelle') },
        paragraphs: [
          {
            en: 'The texts, illustrations, posters, screenshots and code of this site are the work of Cléry Arque-Ferradou unless stated otherwise. Any reproduction without authorisation is prohibited.',
            fr: fr('Les textes, illustrations, affiches, captures et le code de ce site sont l’œuvre de Cléry Arque-Ferradou, sauf mention contraire. Toute reproduction sans autorisation est interdite.'),
          },
          {
            en: 'Icons of third-party services come from selfh.st/icons; they remain the property of their respective owners and only identify the software mentioned.',
            fr: fr('Les icônes des services tiers proviennent de selfh.st/icons\u00a0; elles restent la propriété de leurs éditeurs et servent uniquement à identifier les logiciels cités.'),
          },
          {
            en: 'The Instrument Sans and EB Garamond typefaces are distributed under the SIL Open Font License.',
            fr: fr('Les polices Instrument Sans et EB Garamond sont distribuées sous licence SIL Open Font License.'),
          },
        ],
      },
      {
        label: { en: 'links and liability', fr: fr('liens et responsabilité') },
        paragraphs: [
          {
            en: 'Links to third-party sites (GitHub, TryHackMe, the blog, and others) are given for reference. The publisher does not control their content and accepts no responsibility for it.',
            fr: fr('Les liens vers des sites tiers (GitHub, TryHackMe, le blog, et d’autres) sont donnés à titre de référence. L’éditeur ne contrôle pas leur contenu et décline toute responsabilité à leur égard.'),
          },
          {
            en: 'The information is published in good faith; it may change or contain mistakes.',
            fr: fr('Les informations sont publiées de bonne foi\u00a0; elles peuvent évoluer ou contenir des erreurs.'),
          },
        ],
      },
      {
        label: { en: 'personal data', fr: fr('données personnelles') },
        paragraphs: [
          {
            en: 'How data is processed is described in the privacy policy.',
            fr: fr('Le traitement des données est décrit dans la politique de confidentialité.'),
          },
        ],
      },
      {
        label: { en: 'applicable law', fr: fr('droit applicable') },
        paragraphs: [
          {
            en: 'This site and this notice are governed by French law.',
            fr: fr('Le présent site et ses mentions sont soumis au droit français.'),
          },
        ],
      },
    ],
  },

  privacy: {
    id: 'privacy',
    path: '/confidentialite',
    label: { en: 'privacy policy', fr: fr('confidentialité') },
    title: { en: 'Privacy policy', fr: fr('Politique de confidentialité') },
    lead: {
      en: 'What the site receives, why, and for how long.',
      fr: fr('Ce que le site reçoit comme données, pourquoi, et combien de temps.'),
    },
    updated: UPDATED,
    back: { en: 'back to the site', fr: fr('retour au site') },
    backHref: '/',
    other: { label: { en: 'legal notice', fr: fr('mentions légales') }, href: '/mentions-legales' },
    notice: {
      en: 'The French version of this page is the authoritative one.',
      fr: fr('La version française de cette page fait foi.'),
    },
    sections: [
      {
        label: { en: 'controller', fr: fr('responsable') },
        paragraphs: [
          {
            en: 'The controller of the data described here is Cléry Arque-Ferradou, Toulouse, France. Any question or request: ' + EMAIL + '.',
            fr: fr('Le responsable des traitements décrits ici est Cléry Arque-Ferradou, Toulouse, France. Pour toute question ou demande\u00a0: ' + EMAIL + '.'),
          },
        ],
      },
      {
        label: { en: 'what the site does not do', fr: fr('ce que le site ne fait pas') },
        paragraphs: [
          {
            en: 'No form, no account, no payment, no advertising, no advertising tracker, no selling of data, no profiling.',
            fr: fr('Pas de formulaire, pas de compte, pas de paiement, pas de publicité, pas de traceur publicitaire, pas de revente de données, pas de profilage.'),
          },
        ],
      },
      {
        label: { en: 'server logs', fr: fr('journaux techniques') },
        paragraphs: [
          {
            en: 'Like any web server, the hosting records connection logs: IP address, date and time, requested address, browser type. Legal basis: the legitimate interest in keeping the site secure and preventing abuse. Retention: the logs rotate automatically and are kept only as long as security requires.',
            fr: fr('Comme tout serveur web, l’hébergement enregistre des journaux de connexion\u00a0: adresse IP, date et heure, adresse demandée, type de navigateur. Base légale\u00a0: l’intérêt légitime à assurer la sécurité du site et à prévenir les abus. Conservation\u00a0: les journaux tournent automatiquement et sont conservés le temps strictement nécessaire à la sécurité.'),
          },
        ],
      },
      {
        label: { en: 'audience measurement', fr: fr('mesure d’audience') },
        paragraphs: [
          {
            en: 'The site uses Cloudflare Web Analytics, an aggregated measurement provided by Cloudflare, Inc. It collects anonymous visit statistics (pages viewed, country, browser) without advertising cookies and without individual profiling.',
            fr: fr('Le site utilise Cloudflare Web Analytics, une mesure agrégée fournie par Cloudflare, Inc. Elle recueille des statistiques de consultation anonymes (pages vues, pays, navigateur) sans cookie publicitaire et sans profilage individuel.'),
          },
        ],
      },
      {
        label: { en: 'cookies', fr: fr('cookies') },
        paragraphs: [
          {
            en: 'There is no consent banner because the site sets no advertising, analytics or social-network cookie. One or more strictly necessary technical cookies may be set by Cloudflare to check that a visitor is not a robot (for example cf_clearance). You can delete or block them in your browser; the site remains reachable after the bot check.',
            fr: fr('Il n’y a pas de bandeau de consentement car le site ne pose aucun cookie publicitaire, analytique ou de réseau social. Un ou plusieurs cookies techniques strictement nécessaires peuvent être déposés par Cloudflare pour vérifier qu’un visiteur n’est pas un robot (par exemple cf_clearance). Vous pouvez les supprimer ou les bloquer depuis votre navigateur\u00a0; le site reste accessible après la vérification anti-robot.'),
          },
        ],
      },
      {
        label: { en: 'e-mail', fr: fr('courriel') },
        paragraphs: [
          {
            en: 'If you write to me, your address and the content of the message are used only to answer you. They are neither shared nor sold. Retention: for the duration of the exchange, unless a legal obligation says otherwise.',
            fr: fr('Si vous m’écrivez, votre adresse et le contenu du message servent uniquement à vous répondre. Ils ne sont ni cédés ni revendus. Conservation\u00a0: le temps de l’échange, sauf obligation légale contraire.'),
          },
        ],
      },
      {
        label: { en: 'fonts and third parties', fr: fr('polices et tiers') },
        paragraphs: [
          {
            en: 'The typefaces are served from this site itself; no request is made to Google Fonts. The only third-party requests are those of the Cloudflare network described above. External links (GitHub, TryHackMe, the blog) are only contacted if you click them.',
            fr: fr('Les polices de caractères sont servies depuis ce site\u00a0; aucun appel n’est fait à Google Fonts. Les seules requêtes vers un tiers sont celles du réseau Cloudflare décrit plus haut. Les liens externes (GitHub, TryHackMe, le blog) ne sont contactés que si vous cliquez.'),
          },
        ],
      },
      {
        label: { en: 'transfers outside the EU', fr: fr('transferts hors Union européenne') },
        paragraphs: [
          {
            en: 'Cloudflare, Inc. is established in the United States; the technical data of the traffic passes through its global network. The safeguards it applies are described in Cloudflare’s own privacy policy (cloudflare.com/privacypolicy).',
            fr: fr('Cloudflare, Inc. est établi aux États-Unis\u00a0; les données techniques liées au trafic transitent par son réseau mondial. Les garanties qu’elle applique sont décrites dans la politique de confidentialité de Cloudflare (cloudflare.com/privacypolicy).'),
          },
        ],
      },
      {
        label: { en: 'your rights', fr: fr('vos droits') },
        paragraphs: [
          {
            en: 'Under the GDPR you have a right of access, rectification, erasure, objection and restriction. To exercise it, write to ' + EMAIL + '. You may also lodge a complaint with the CNIL (cnil.fr).',
            fr: fr('Conformément au RGPD, vous disposez d’un droit d’accès, de rectification, d’effacement, d’opposition et de limitation. Pour l’exercer, écrivez à ' + EMAIL + '. Vous pouvez également introduire une réclamation auprès de la CNIL (cnil.fr).'),
          },
        ],
      },
      {
        label: { en: 'changes', fr: fr('modifications') },
        paragraphs: [
          {
            en: 'This policy may be updated; the date at the top gives the latest version.',
            fr: fr('Cette politique peut être mise à jour\u00a0; la date en tête indique la dernière version.'),
          },
        ],
      },
    ],
  },
}

export const legalList: LegalDoc[] = [legalDocs.legal, legalDocs.privacy]

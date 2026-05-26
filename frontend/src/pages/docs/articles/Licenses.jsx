import { H2, P, UL, Code, Callout } from "../../../components/docs/Primitives";

export default function Licenses() {
  return (
    <>
      <P>Chaque serveur reçoit une <Code>license_key</Code> au format <Code>BStudio-XXXXXXXX</Code> à sa création. C'est l'identifiant lisible affiché dans l'UI et utilisé par la ressource Lua.</P>

      <H2 id="roles">Une licence = 4 choses</H2>
      <UL>
        <li>Un <Code>server_id</Code> (UUID interne)</li>
        <li>Une <Code>license_key</Code> (lisible)</li>
        <li>Un <Code>api_token</Code> (auth API)</li>
        <li>Une IP whitelist (couplage matériel/réseau)</li>
      </UL>

      <H2 id="expiration">Expiration & quota</H2>
      <P>Chaque serveur a un champ <Code>expiration</Code> (ISO date) et <Code>quota_slots</Code>. Le panel marque automatiquement le serveur comme "Expiré" si la date est dépassée. La ressource peut refuser de démarrer en V2 si la licence est invalide.</P>

      <Callout variant="gold" title="Monétisation">
        Le système de licence est conçu pour être branché à Stripe : 1 abonnement → 1 license_key avec date d'expiration. Webhook Stripe → met à jour <Code>expiration</Code> + <Code>active</Code> côté DB.
      </Callout>
    </>
  );
}

import { H2, H3, P, OL, CodeBlock, Callout, Code } from "../../../components/docs/Primitives";

export default function InstallPanel() {
  return (
    <>
      <P>Trois façons d'installer BStudio Panel selon ton infra.</P>

      <H2 id="emergent">Option 1 — Emergent (zero setup)</H2>
      <Callout variant="gold" title="Recommandé pour démarrer">
        Si tu lis cette doc depuis l'URL <Code>preview.emergentagent.com</Code>, ton panel est déjà déployé.
        Connecte-toi via Discord ou utilise le bouton <strong>Super Admin</strong> du mode dev sur <Code>/login</Code>.
      </Callout>

      <H2 id="docker">Option 2 — Docker Compose (production)</H2>
      <OL>
        <li>Clone le repo et configure <Code>.env</Code> :</li>
      </OL>
      <CodeBlock language="bash">
{`git clone <your-repo>
cd bstudio
cp .env.example .env
# Édite .env avec ton DISCORD_CLIENT_SECRET et JWT_SECRET`}
      </CodeBlock>
      <OL>
        <li value="2">Lance la stack :</li>
      </OL>
      <CodeBlock language="bash">
{`docker compose up -d
# panel  → http://localhost:3000
# api    → http://localhost:8001
# mongo  → mongodb://localhost:27017`}
      </CodeBlock>
      <OL>
        <li value="3">Vérifie la santé du backend :</li>
      </OL>
      <CodeBlock language="bash">
{`curl http://localhost:8001/api/health
# {"status":"ok","db":"ok","time":"..."}`}
      </CodeBlock>

      <H2 id="manual">Option 3 — Installation manuelle</H2>
      <CodeBlock language="bash">
{`# Backend
cd backend
python3.11 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp ../.env.example .env  # remplis les valeurs
uvicorn server:app --host 0.0.0.0 --port 8001

# Frontend (autre terminal)
cd frontend
yarn install
echo "REACT_APP_BACKEND_URL=http://localhost:8001" > .env
yarn start`}
      </CodeBlock>

      <Callout variant="warn" title="MongoDB requis">
        Le backend a besoin d'une instance MongoDB joignable. <Code>docker run -d -p 27017:27017 mongo:7</Code> fait l'affaire en dev.
      </Callout>
    </>
  );
}

import { H2, P, OL, CodeBlock, Callout } from "../../../components/docs/Primitives";

export default function InstallVps() {
  return (
    <>
      <P>Installation sur un VPS Ubuntu 22.04 LTS (testé). Compte sudo requis.</P>

      <H2 id="prereq">Prérequis système</H2>
      <CodeBlock language="bash">
{`sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git build-essential python3.11 python3.11-venv \\
                    python3-pip nginx ufw

# Node.js 20 (pour frontend & bot Discord)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt install -y nodejs
sudo npm install -g yarn pm2`}
      </CodeBlock>

      <H2 id="mongo">MongoDB</H2>
      <CodeBlock language="bash">
{`# Import GPG key MongoDB 7
curl -fsSL https://pgp.mongodb.com/server-7.0.asc | \\
  sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor

echo "deb [arch=amd64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg] \\
  https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | \\
  sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

sudo apt update && sudo apt install -y mongodb-org
sudo systemctl enable --now mongod`}
      </CodeBlock>

      <H2 id="clone">Cloner & configurer</H2>
      <CodeBlock language="bash">
{`cd /opt
sudo git clone <your-repo> bstudio && cd bstudio
sudo chown -R $USER:$USER /opt/bstudio
cp .env.example .env
nano .env  # remplis DISCORD_CLIENT_SECRET, JWT_SECRET, etc.`}
      </CodeBlock>

      <H2 id="firewall">Firewall</H2>
      <CodeBlock language="bash">
{`sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable`}
      </CodeBlock>

      <Callout variant="info" title="Suite de l'install">
        Continue avec <a href="/docs/deploy-nginx" className="text-yellow-400 underline">Nginx + SSL</a> pour exposer le panel en HTTPS.
      </Callout>
    </>
  );
}

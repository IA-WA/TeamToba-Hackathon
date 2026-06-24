# Local Development Environment Setup Guide 

This guide covers installing the local tools needed to run and develop the project. It also covers common Docker commands needed to use the app.

## 1. Update Ubuntu Packages

```bash
sudo apt update
sudo apt upgrade -y
```

Install common development utilities:

```bash
sudo apt install -y curl git ca-certificates
```

## 2. Install Python


```bash
sudo apt install -y python3 python3-pip python3-venv
```

Confirm the installation worked:

```bash
python3 --version
```

## 3. Install Node.js and npm

Install NVM

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.5/install.sh | bash
sudo apt install -y nodejs npm
```

Add NVM to your path
```bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"  # This loads nvm
[ -s "$NVM_DIR/bash_completion" ] && \. "$NVM_DIR/bash_completion"  # This loads nvm bash_completion
```

Install Node:
```bash
nvm install --lts v22.23.1
```

Check the installation:

```bash
node --version
npm --version
```

The frontend is a Vite + React app located at `Frontend/buglife`.

## 4. Install Docker

Setup Docker's `apt` Repository:

```bash
# Add Docker's official GPG key:
sudo apt update
sudo apt install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# Add the repository to Apt sources:
sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update
```

Install the latest version of Docker:

```bash
sudo apt -y install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

Add user to Docker group:

```Bash
sudo groupadd docker
sudo usermod -aG docker $USER
```

Apply docker group changes:
```bash
newgrp docker
```
Verify the installation worked:
```bash
docker --version
docker run hello-world
```

Note:
- If you encounter a permission error when trying to run the `hello-world` image, restart your terminal by closing and reopening it.

## 5. Configure Environment Variables

From the project root:

```bash
cp .env.example .env
```

## 6. Run the Project with Docker

From the project root:

```bash
docker compose up --build
```

Open:

- Frontend: http://localhost:5173
- Backend: http://localhost:8000/admin

Django migrations run automatically before the backend server starts.

Stop the project:

```bash
docker compose down
```

Stop the project and remove the local PostgreSQL volume, only use this if you want to clear the postgreSQL database:

```bash
docker compose down -v
```

## Common Commands

Build and start all services:

```bash
docker compose up --build
```

Start existing containers:

```bash
docker compose up
```

Create a superuser to access the backend:

```bash
docker compose exec backend python manage.py createsuperuser
```

View logs:

```bash
docker compose logs -f
```
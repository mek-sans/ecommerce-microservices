# Deploying ShopFlow to Oracle Cloud Always Free (ARM64 VM)

## 1. Create an Always Free Ampere VM
1. In Oracle Cloud Console → **Compute → Instances → Create Instance**.
2. **Image:** Ubuntu 24.04 Minimal (aarch64).
3. **Shape:** `VM.Standard.A1.Flex` (Always Free) — **2 OCPUs, 6–12 GB RAM**.
4. Download or paste your SSH public key, then create the instance and note its **Public IP**.

## 2. Open Ingress Ports in OCI VCN Security List
In your VCN's **Default Security List → Add Ingress Rules** (Source CIDR `0.0.0.0/0`, TCP):
- `8001–8004` (Microservices REST APIs & Swagger `/docs`)
- `3000` (Grafana UI)
- `9090` (Prometheus UI — optional for demo)

## 3. Configure Ubuntu VM & Install Docker
SSH into the VM:
```bash
ssh ubuntu@<VM_PUBLIC_IP>
```

Install Docker & Compose plugin:
```bash
sudo apt-get update && sudo apt-get install -y docker.io docker-compose-v2 git
sudo usermod -aG docker ubuntu
newgrp docker
```

Open ports in Ubuntu's `iptables` (Oracle Ubuntu images block non-22 ports by default):
```bash
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 3000 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 8001:8004 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 9090 -j ACCEPT
sudo netfilter-persistent save || true
```

## 4. Pull & Run Production Stack
```bash
git clone <YOUR_GITHUB_REPO_URL>
cd ecommerce-microservices
cp .env.example .env
# Edit .env: set DOCKERHUB_USERNAME=<your-dockerhub-username> and strong DB/Grafana passwords
nano .env

docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
```

Verify:
```bash
curl http://<VM_PUBLIC_IP>:8001/health
curl http://<VM_PUBLIC_IP>:8002/health
curl http://<VM_PUBLIC_IP>:8003/health
curl http://<VM_PUBLIC_IP>:8004/health
```
Open Grafana at `http://<VM_PUBLIC_IP>:3000`.

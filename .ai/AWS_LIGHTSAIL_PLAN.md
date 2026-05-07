# AWS Lightsail Plan for 4 Next.js Projects

## Overview
Running 4 Next.js applications on AWS Lightsail (x86 architecture).

---

## Lightsail Instance Plans

| Plan | RAM | vCPU | SSD | Bandwidth | Monthly Cost | Suitability |
|------|-----|------|-----|-----------|--------------|-------------|
| **512 MB** | 512 MB | 1 | 20 GB | 1 TB | $3.50 | ❌ Too small for even 1 Next.js app |
| **1 GB** | 1 GB | 1 | 40 GB | 2 TB | $5.00 | ❌ Can run 1 app, tight on memory |
| **2 GB** ⭐ | 2 GB | 1 | 60 GB | 3 TB | $10.00 | ⚠️ Can run 2 apps max with swap |
| **4 GB** ⭐ | 4 GB | 2 | 80 GB | 4 TB | $20.00 | ⚠️ Can run 3-4 apps with swap |
| **8 GB** ✅ | 8 GB | 2 | 160 GB | 5 TB | $40.00 | **Recommended for 4 apps** |
| **16 GB** | 16 GB | 4 | 320 GB | 6 TB | $80.00 | Comfortable, room to grow |

---

## Recommended Plan

### 🏆 Best Choice: 8 GB Plan ($40/month)

**Why:**
- **8 GB RAM** = ~2 GB per Next.js app (comfortable)
- **2 vCPUs** handle concurrent requests across 4 apps
- **160 GB SSD** plenty for builds and static files
- **5 TB bandwidth** generous for most use cases
- **No swap needed** = better performance

---

## Alternative: Budget Option

### 💰 4 GB Plan ($20/month) + Swap

**Setup:**
```bash
# Create 4GB swap file
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

**Considerations:**
- ⚠️ Uses disk as RAM (slower)
- ⚠️ Risk of performance degradation under load
- ✅ Saves $20/month

---

## Architecture for 4 Apps on Single Lightsail

```
┌─────────────────────────────────────────┐
│           Lightsail Instance            │
│              (8 GB Plan)                │
├─────────────────────────────────────────┤
│  ┌─────────┐  ┌─────────┐  ┌─────────┐ │
│  │  Nginx  │  │  App 1  │  │  App 2  │ │
│  │  :80    │  │  :3001  │  │  :3002  │ │
│  │  :443   │  └─────────┘  └─────────┘ │
│  └────┬────┘  ┌─────────┐  ┌─────────┐ │
│       │       │  App 3  │  │  App 4  │ │
│       └──────►│  :3003  │  │  :3004  │ │
│               └─────────┘  └─────────┘ │
└─────────────────────────────────────────┘
```

---

## Cost Comparison: Lightsail vs EC2 ARM

| Setup | Monthly Cost | Architecture | Performance |
|-------|--------------|--------------|-------------|
| **1× Lightsail 8 GB** | $40 | x86 | Good |
| **1× EC2 t4g.large** | ~$56 | ARM | Better |
| **4× Lightsail 2 GB** | $40 | x86 | Isolated but weak |
| **1× Lightsail 4 GB** | $20 | x86 | Budget, with swap |

---

## Lightsail Pros & Cons

### ✅ Pros
- Simple pricing (no surprise bills)
- Easy to set up and manage
- Includes static IP, DNS management
- Predictable monthly cost
- Good for beginners

### ❌ Cons
- No ARM/Graviton option (x86 only)
- Less flexible than EC2
- No auto-scaling
- Harder to migrate to ECS/EKS later

---

## Deployment Steps

1. **Create Lightsail Instance**
   - OS: Ubuntu 22.04 LTS
   - Plan: 8 GB ($40/month)
   - Region: Closest to your users

2. **Install Docker & Docker Compose**
   ```bash
   curl -fsSL https://get.docker.com | sh
   sudo usermod -aG docker $USER
   ```

3. **Setup Nginx Reverse Proxy**
   ```bash
   sudo apt update
   sudo apt install nginx
   ```

4. **Deploy Apps with Docker Compose**
   - Use provided `docker-compose.prod.yml`
   - Configure Nginx for each domain

---

## Summary

| Your Budget | Recommendation |
|-------------|----------------|
| **$20/month** | 4 GB plan + 4GB swap (budget) |
| **$40/month** | 8 GB plan (recommended) ✅ |
| **$56/month** | Consider EC2 t4g.large (better value) |

**Final Verdict**: Lightsail 8 GB at $40/month is a solid choice for simplicity, but EC2 ARM offers better price-performance if you're comfortable with slightly more complexity.

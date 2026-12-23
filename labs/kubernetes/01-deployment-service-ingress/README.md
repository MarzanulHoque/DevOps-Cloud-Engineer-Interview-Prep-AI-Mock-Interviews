# Lab 01 — Deployments, Services, Ingress & Gateway API

Covers **Section 7 (`s07-l14`–`s07-l40`)**: rolling updates, Service discovery via CoreDNS FQDNs, `ClusterIP` vs `NodePort` vs `LoadBalancer`, `Ingress` controller lifecycle, and **Gateway API** canary traffic splitting.

## Files in This Lab

| File | Purpose |
| --- | --- |
| `deployment.yaml` | `Namespace` `demo-web` + 3-replica `Deployment` `web-api` (`RollingUpdate` `maxSurge: 1`, `maxUnavailable: 0`, `requests`/`limits`, `readinessProbe`) |
| `service.yaml` | `ClusterIP` Service (`web-api`), `NodePort` Service (`web-api-nodeport`), commented `LoadBalancer` example, and FQDN breakdown |
| `ingress.yaml` | L7 `Ingress` using `ingressClassName: nginx` with notes on `kubernetes/ingress-nginx` archival (March 2026) and migration paths |
| `gateway-httproute.yaml` | `Gateway` + `HTTPRoute` performing a native `90/10` canary split without custom annotations |

## Quick Validation & Apply

```bash
cd labs/kubernetes/01-deployment-service-ingress

# 1. Client-side dry-run (add --validate=false if no cluster API server is reachable)
kubectl apply --dry-run=client -f deployment.yaml -f service.yaml -f ingress.yaml

# 2. Apply Deployment and Services to a real local/dev cluster (kind, minikube, Docker Desktop)
kubectl apply -f deployment.yaml -f service.yaml

# 3. Inspect rollout, Pods, Services, and EndpointSlices
kubectl rollout status deployment/web-api -n demo-web
kubectl get all,endpointslices -n demo-web
```

> **Gateway API note:** `gateway-httproute.yaml` requires the `gateway.networking.k8s.io/v1` CRDs and a Gateway controller (such as **F5 NGINX Gateway Fabric** or **Envoy Gateway**) to be installed in your cluster before applying.

## In-Cluster FQDN & Service Discovery Test

Kubernetes CoreDNS assigns every `Service` a predictable FQDN:

`<service>.<namespace>.svc.cluster.local` → **`web-api.demo-web.svc.cluster.local`**

Test DNS resolution and HTTP connectivity from a temporary Pod in the `default` namespace (cross-namespace lookup):

```bash
kubectl run curl-test --rm -it --restart=Never --image=curlimages/curl:8.11.1 -- \
  sh -c "nslookup web-api.demo-web.svc.cluster.local || true; curl -i http://web-api.demo-web.svc.cluster.local"
```

- Same-namespace callers (inside `demo-web`) can call `http://web-api`.
- Cross-namespace callers must use `http://web-api.demo-web` or the full FQDN `http://web-api.demo-web.svc.cluster.local`.
- Only Pods passing their `readinessProbe` are added to `EndpointSlice` objects and receive Service traffic.

## Ingress vs Gateway API Takeaways

| Dimension | `Ingress` (`networking.k8s.io/v1`) | Gateway API (`gateway.networking.k8s.io/v1`) |
| --- | --- | --- |
| **Protocols** | HTTP / HTTPS only | HTTP, HTTPS, gRPC (Standard); TCP, TLS, UDP (Experimental) |
| **Ownership** | Single resource mixes LB, TLS, and app paths | Role-separated: `GatewayClass` (infra) → `Gateway` (ops) → `HTTPRoute` (app) |
| **Canary / Traffic Split** | Requires controller-specific annotations | Native typed `backendRefs[].weight` (e.g., `90` / `10`) |
| **Cross-namespace** | Restricted / non-standard | Explicit `allowedRoutes` + `ReferenceGrant` |
| **NGINX Controller Note** | Community `kubernetes/ingress-nginx` was archived **March 2026**; use F5 `nginxinc/kubernetes-ingress` for existing Ingress or migrate to Gateway API | Implemented by **F5 NGINX Gateway Fabric**, **Envoy Gateway**, **Cilium**, and managed cloud controllers |

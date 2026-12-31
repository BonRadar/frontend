# frontend

Spletni odjemalec sistema BonRadar (Angular 22). Študentu pokaže restavracije s študentsko prehrano in katere od njih lahko obišče v razpoložljivem času.

Aplikacija zaenkrat vsebuje samo ogrodje: glavo in prazen prostor za strani.

## Predpogoji

- Node.js 24 in npm 11.

## Namestitev

```shell
git clone https://github.com/BonRadar/frontend.git
cd frontend
npm ci
```

## Razvojni način

```shell
# zažene razvojni strežnik na http://localhost:4200 in ob spremembi kode osveži stran
npm start
```

## Testi in gradnja

```shell
# enkrat požene vse teste (Vitest)
npm test -- --watch=false

# produkcijska gradnja v dist/frontend/browser
npm run build
```

## Vsebnik

Slika vsebuje zgrajeno aplikacijo in nginx na vratih 8080. nginx posreduje `/v1/restaurants` na `restavracije:8080` in `/v1/lunch-options` na `koordinator:8080`; ostale poti pod `/v1/` vrnejo 404. Imeni `restavracije` in `koordinator` morata biti razrešljivi, sicer se nginx ne zažene.

```shell
docker build -t frontend:1.0.0 .
```

## Kubernetes (kind)

Storitvi (Service) `restavracije` in `koordinator` morata v gruči že obstajati.

```shell
kind load docker-image frontend:1.0.0
kubectl apply -f k8s/frontend.yaml
kubectl get pods -l app=frontend
# aplikacija je nato na http://localhost:4200
kubectl port-forward service/frontend 4200:8080
```

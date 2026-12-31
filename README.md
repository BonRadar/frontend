# frontend

Spletni odjemalec sistema BonRadar (Angular 22). Študentu pokaže restavracije s študentsko prehrano in katere od njih lahko obišče v razpoložljivem času.

Aplikacija zaenkrat vsebuje osnovo: navigacijo, stran »ni najdena«, branje nastavitev in tipe API. Stran `/restaurants` prikaže seznam restavracij s filtrom po mestu, restavracije v bližini izbrane lokacije in podrobnosti posamezne restavracije; iskanje kosila je še v pripravi.

## Predpogoji

- Node.js 24 in npm 11.
- Java (JDK) za generiranje tipov API.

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

Razvojni strežnik posreduje klice API po [proxy.conf.json](proxy.conf.json), zato storitvi zaženi na teh vratih:

| Storitev | Poti | Vrata |
|---|---|---|
| `koordinator` | `/v1/lunch-options` | 8080 |
| `restavracije` | `/v1/restaurants` | 8081 |

## Nastavitve

[public/config.json](public/config.json) se prebere ob zagonu aplikacije. `faculties` je seznam izhodišč (`name`, `lat`, `lon`). V Kubernetesu datoteko prekrije ConfigMap iz [k8s/frontend.yaml](k8s/frontend.yaml).

## Tipi API

Posnetka pogodb sta v `contracts/`, iz njiju generirani tipi pa v `src/app/api/` (ne urejaj jih ročno).

```shell
# prekopira pogodbi iz sosednjih submodulov (deluje samo v korenskem repozitoriju)
npm run contracts:update
# ponovno generira tipe; CI preveri, da se ujemajo z gitom
npm run generate:api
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

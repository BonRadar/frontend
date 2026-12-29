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

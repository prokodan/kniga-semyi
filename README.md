# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51894364080
- **Место:** mock
- **Версия продукта:** 714142b
- **Сценарии с ветки:** z6/fk3-kadr
- **Сценарий × устройство:** 4, прошло 0, не прошло 4

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| #2119 без задержки | iphone | 1. открытия | замер expect(received).toBe(expected) // Object.is equality Expected: "" Received: "0✓ кадр=да  complete скрыта=false $RB=0 $RT=number vt=function n=1 INPUT#commun:block/visible/160x48 < DETAILS[open]#:block/visible/350x65 ;; 1✓ кадр=да  complete скрыта=false $RB=0 $RT=number vt=function n=1 INPUT#c | iphone/kadr-2119-2119-bez-zaderzhki/01-otkrytiya-upal.jpg |
| #2119 как было | iphone | 1. открытия | замер expect(received).toBe(expected) // Object.is equality Expected: "" Received: "0✗ кадр=нет  interactive скрыта=false $RB=2 $RT=undefined vt=function n=1 INPUT#commun:block/visible/160x48 < DETAILS[open]#:block/visible/350x54 ;; 1✗ кадр=нет  interactive скрыта=false $RB=2 $RT=undefined vt=functi | iphone/kadr-2119-2119-kak-bylo/01-otkrytiya-upal.jpg |
| #2119 с кадрами | iphone | 1. открытия | замер expect(received).toBe(expected) // Object.is equality Expected: "" Received: "0✗ кадр=да  interactive скрыта=false $RB=0 $RT=number vt=function n=1 INPUT#commun:block/visible/160x48 < DETAILS[open]#:block/visible/350x54 ;; 1✗ кадр=да  interactive скрыта=false $RB=0 $RT=number vt=function n=1 I | iphone/kadr-2119-2119-s-kadrami/01-otkrytiya-upal.jpg |
| #2119 снимок | iphone | 1. открытия | замер expect(received).toBe(expected) // Object.is equality Expected: "" Received: "0✗ кадр=нет снимок: page.screenshot: Timeout 2000ms exceeded interactive скрыта=false $RB=2 $RT=undefined vt=function n=1 INPUT#commun:block/visible/160x48 < DETAILS[open]#:block/visible/350x54 ;; 1✗ кадр=нет снимок: | iphone/kadr-2119-2119-snimok/01-otkrytiya-upal.jpg |

## Все шаги

### ❌ #2119 без задержки — iPhone, вертикально

Роль: семья · папка `iphone/kadr-2119-2119-bez-zaderzhki`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | открытия | ❌ упал | 2.4 с | [01-otkrytiya-upal](iphone/kadr-2119-2119-bez-zaderzhki/01-otkrytiya-upal.jpg) [01-otkrytiya-upal-ves](iphone/kadr-2119-2119-bez-zaderzhki/01-otkrytiya-upal-ves.jpg) |  |

### ❌ #2119 как было — iPhone, вертикально

Роль: семья · папка `iphone/kadr-2119-2119-kak-bylo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | открытия | ❌ упал | 20.3 с | [01-otkrytiya-upal](iphone/kadr-2119-2119-kak-bylo/01-otkrytiya-upal.jpg) [01-otkrytiya-upal-ves](iphone/kadr-2119-2119-kak-bylo/01-otkrytiya-upal-ves.jpg) |  |

### ❌ #2119 с кадрами — iPhone, вертикально

Роль: семья · папка `iphone/kadr-2119-2119-s-kadrami`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | открытия | ❌ упал | 18.8 с | [01-otkrytiya-upal](iphone/kadr-2119-2119-s-kadrami/01-otkrytiya-upal.jpg) [01-otkrytiya-upal-ves](iphone/kadr-2119-2119-s-kadrami/01-otkrytiya-upal-ves.jpg) |  |

### ❌ #2119 снимок — iPhone, вертикально

Роль: семья · папка `iphone/kadr-2119-2119-snimok`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | открытия | ❌ упал | 24.2 с | [01-otkrytiya-upal](iphone/kadr-2119-2119-snimok/01-otkrytiya-upal.jpg) [01-otkrytiya-upal-ves](iphone/kadr-2119-2119-snimok/01-otkrytiya-upal-ves.jpg) |  |

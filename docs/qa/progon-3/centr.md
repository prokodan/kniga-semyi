# Прогон 3 · Центр, киоск, админка

Области 7, 8, 10. Версия и порядок — [README](README.md). Что делать и чего ждать — строка с тем же номером в [COVERAGE.md](../COVERAGE.md), о новом поведении (N) — в [прогоне 2](../progon-2/centr.md).

## 7. Центр

| № | Было (прогон 2) | Что чинили с тех пор | Чем гнать | Устройства | Стало |
| --- | --- | --- | --- | --- | --- |
| 7-01 | ✅ iPh, And, ПК |  | `b3-1-g6`, `b33-g-apply` | iPh, And, ПК | ✅ iPh, And, ПК |
| 7-02 | — на стенде нет сочетания «новый сайт включён, центры выключены»; с флагами как в проде /centers отвечает «Такой страницы нет» (ПК, iPh) |  | `b33-a-prod` | iPh, And, ПК | — на стенде нет сочетания «новый сайт включён, центры выключены»; с флагами как в проде /centers отвечает «Такой страницы нет» (ПК, iPh) |
| 7-03 | ✅ iPh, ПК |  | `b33-a-prod` | ПК | ✅ iPh, ПК |
| 7-04 | ✅ iPh, And, ПК |  | `b33-g-apply` | iPh, And, ПК | ✅ iPh, And, ПК |
| 7-05 | ✅ iPh, And, ПК |  | `b33-c-zayavka` | ПК, iPh | ✅ iPh, ПК |
| 7-06 | ✅ iPh, And, ПК |  | `b33-c-zayavka` | iPh, And, ПК | ✅ iPh, ПК |
| 7-07 | ✅ iPh, And, ПК |  | `b33-c-zayavka` | ПК, iPh | ✅ iPh, ПК |
| 7-08 | ✅ iPh, And, ПК |  | `b33-c-zayavka` | ПК, iPh | ✅ iPh, ПК |
| 7-09 | ✅ iPh, And, ПК |  | `b33-c-zayavka` | ПК, iPh | ✅ iPh, ПК |
| 7-10 | ✅ iPh, And, ПК |  | `b33-g-login` | ПК, iPh | ✅ iPh, And, ПК |
| 7-11 | ✅ iPh, And, ПК |  | `b33-g-login` | iPh, And, ПК | ✅ iPh, And, ПК |
| 7-12 | ✅ iPh, And, ПК |  | `b33-c-zayavka` | ПК, iPh | ✅ iPh, ПК |
| 7-13 | ✅ iPh, And, ПК |  | `b33-g-switch` | ПК, iPh | ✅ iPh, And, ПК |
| 7-14 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | ПК, iPad | ✅ iPh, iPad боком, And, ПК |
| 7-15 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi`, `b33-c-prochee` | ПК | ✅ iPh, iPad боком, And, ПК |
| 7-16 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | iPad, ПК | ✅ iPh, iPad боком, And, ПК |
| 7-17 | ✅ iPh, And, ПК |  | `b33-g-pin` | ПК | ✅ iPh, And, ПК |
| 7-18 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-19 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | ПК | ✅ iPh, iPad боком, And, ПК |
| 7-20 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-21 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | ПК | ✅ iPh, iPad боком, And, ПК |
| 7-22 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | ПК | ✅ iPh, iPad боком, And, ПК |
| 7-23 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | ПК | ✅ iPh, iPad боком, And, ПК |
| 7-24 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | iPad, And | ✅ iPh, iPad боком, And, ПК |
| 7-25 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | ПК | ✅ iPh, iPad боком, And, ПК |
| 7-26 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | ПК | ✅ iPh, iPad боком, And, ПК |
| 7-27 | ✅ iPh, And, ПК |  | `b33-c-knigi` | ПК, iPh | ✅ iPh, ПК |
| 7-28 | ✅ iPh, And, ПК |  | `b33-c-knigi` | ПК | ✅ iPh, ПК |
| 7-29 | ✅ iPh, And, ПК |  | `b33-c-knigi` | ПК | ✅ iPh, ПК |
| 7-30 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee`, `b33-c-zayavka` | ПК, iPh | ✅ iPh, ПК |
| 7-31 | ✅ ПК; ❌ iPh #1958 (цвет «Нефрит» за рамкой), остальное ✅ | #1958 (#2135) | `b33-c-prochee` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-32 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-33 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-34 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-35 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | iPh, And, ПК | ✅ iPh, iPad боком, And, ПК |
| 7-36 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-37 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-38 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК, iPh | ✅ iPh, ПК |
| 7-39 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК, iPh | ✅ iPh, ПК |
| 7-40 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК, iPh | ✅ iPh, ПК |
| 7-41 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК | ✅ iPh, ПК |
| 7-42 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК | ✅ iPh, ПК |
| 7-43 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК | ✅ iPh, ПК |
| 7-44 | ✅ iPh, And, ПК |  | `b33-c-dengi`, `b33-c-podozr` | ПК, iPh | ✅ iPh, ПК |
| 7-45 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК, iPh | ✅ iPh, ПК |
| 7-46 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК | ✅ iPh, ПК |
| 7-47 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК | ✅ iPh, ПК |
| 7-48 | ✅ iPh, And, ПК |  | `b33-c-dengi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-49 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК, iPh | ✅ iPh, ПК |
| 7-50 | ✅ iPh, ПК |  | `b33-c-podozr` | ПК, iPh | ✅ iPh, ПК |
| 7-51 | ✅ iPh, And, ПК |  | `b33-c-dengi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-52 | ✅ iPh, And, ПК |  | `b33-c-dengi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-53 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК, iPh | ✅ iPh, ПК |
| 7-54 | ✅ iPh, And, ПК |  | `b33-c-dengi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-55 | ✅ iPh, And, ПК |  | `b33-c-dengi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-56 | ✅ iPh, And, ПК |  | `n1-bez-start`, `b33-a-dop`, `b33-c-dengi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-57 | ✅ iPh, And, ПК |  | `b33-c-knigi` | ПК, iPh | ✅ iPh, ПК |
| 7-58 | ✅ iPh, And, ПК |  | `b33-c-knigi` | ПК, iPh | ✅ iPh, ПК |
| 7-59 | ✅ iPh, And, ПК |  | `b33-c-knigi` | ПК, iPh | ✅ iPh, ПК |
| 7-60 | ✅ iPh, And, ПК |  | `b33-c-knigi` | ПК, iPh | ✅ iPh, ПК |
| 7-61 | ✅ iPh, And, ПК |  | `b33-c-knigi` | ПК, iPh | ✅ iPh, ПК |
| 7-62 | ✅ iPh, And, ПК |  | `b33-c-knigi` | ПК, iPh | ✅ iPh, ПК |
| 7-63 | ✅ iPh, And, ПК |  | `b33-c-knigi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-64 | ✅ iPh, And, ПК |  | `b33-c-knigi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-65 | ✅ iPh, And, ПК |  | `b33-c-knigi` | ПК | ✅ iPh, ПК |
| 7-66 | ✅ iPh, And, ПК |  | `b33-c-knigi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-67 | ✅ iPh, And, ПК |  | `b33-c-dengi`, `b33-c-knigi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-68 | ✅ iPh, And, ПК |  | `b33-c-knigi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-69 | ✅ iPh, And, ПК |  | `b33-c-knigi` | ПК, iPh | ✅ iPh, ПК |
| 7-70 | ✅ iPh, And, ПК |  | `b33-c-knigi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-71 | ❌ ПК, iPh #1952 (текст про две книги); передача ✅ | #1952 (#2135) | `b33-c-knigi` | ПК, iPh | ✅ iPh, ПК |
| 7-72 | ✅ iPh, And, ПК |  | `b33-c-knigi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-73 | ✅ iPh, And, ПК |  | `b33-c-knigi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-74 | ❌ ПК, iPh #1953 (в списке не видно); удаление и возврат ✅ | #1953 (#2135) | `b33-c-knigi` | ПК, iPh | ✅ iPh, ПК |
| 7-75 | ✅ iPh, And, ПК |  | `b33-c-knigi` | ПК | ✅ iPh, ПК |
| 7-76 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | ПК | ✅ iPh, iPad боком, And, ПК |
| 7-77 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК, iPad | ✅ iPh, iPad боком, And, ПК |
| 7-78 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК | ✅ iPh, iPad боком, And, ПК |
| 7-79 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК, iPh | ✅ iPh, ПК |
| 7-80 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК, iPh | ✅ iPh, ПК |
| 7-81 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК, iPh | ✅ iPh, ПК |
| 7-82 | ❌ ПК, iPh #1957 (форма стирается); остальное ✅ | #1957 (#2130) | `b33-c-prochee` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-83 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-84 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-85 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-86 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-87 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-88 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК, iPad, And | ✅ iPh, iPad боком, And, ПК |
| 7-89 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-90 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | iPad, ПК | ✅ iPh, iPad боком, And, ПК |
| 7-91 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-92 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-93 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК, iPad | ✅ iPh, iPad боком, And, ПК |
| 7-94 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК | ✅ iPh, iPad боком, And, ПК |
| 7-95 | ✅ iPh, And, ПК |  | `b33-c-knigi` | ПК, iPh | ✅ iPh, ПК |
| 7-96 | — письма на стенде видны только строкой в логе; само приглашение открывается и принимается ✅ |  | `b33-c-lyudi` | iPh, And, ПК | — письма на стенде видны только строкой в логе; само приглашение открывается и принимается ✅ |
| 7-97 | ✅ iPh, And, ПК |  | `b33-c-zayavka` | iPh, ПК | ✅ iPh, ПК |
| 7-98 | ✅ iPh, And, ПК |  | `b33-c-knigi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-99 | ❌ iPh, ПК #1935 (второе письмо «Счёт готов»); остальное ✅ | #1935 (#2135) | `b33-c-dengi`, `b33-c-podozr` | iPh, ПК | ✅ iPh, ПК |
| 7-100 | ✅ iPh, And, ПК |  | `b33-c-knigi` | iPh, And, ПК | ✅ iPh, ПК |
| 7-101 | ✅ iPh, And, ПК |  | `b33-c-knigi` | ПК | ✅ iPh, ПК |
| 7-102 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК, iPh | ✅ iPh, iPad боком, And, ПК |
| 7-103 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК | ✅ iPh, ПК |
| 7-104 | ✅ iPh, And, ПК |  | `b33-c-dengi` | ПК | ✅ iPh, ПК |
| 7-105 | ✅ iPh, And, ПК |  | `b33-c-knigi` | ПК | ✅ iPh, ПК |
| 7-106 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | ПК | ✅ iPh, iPad боком, And, ПК |
| 7-107 | ✅ iPh, ПК |  | `b33-a-prod` | ПК, iPad | ✅ iPh, ПК |
| 7-108 | ✅ iPh, ПК |  | `b33-a-prod` | ПК | ✅ iPh, ПК |
| 7-N01 | ✅ iPh, And, ПК |  | `b33-c-dengi` | iPh, ПК | ✅ iPh, ПК |
| 7-N02 | — досмотр #2093 |  | своим шагом | ПК | — досмотр #2093 |
| 7-N03 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 7-N04 | ✅ iPh, And, ПК |  | `b33-c-knigi`, `b33-g-desk` | iPh, ПК | ✅ iPh, And, ПК |
| 7-N05 | — досмотр #2093 |  | `b3-1-p6`; в кабинете — своим шагом | ПК | — досмотр #2093 |
| 7-N06 | — досмотр #2093 |  | своим шагом | iPh | — досмотр #2093 |
| 7-N07 | — досмотр #2093 |  | своим шагом | iPh | — досмотр #2093 |
| 7-N08 | — новая: закрытый показ, список пуст → чужой не видит центров и Рода; добавили в список → видит | Ф3 (#2118, #2121) | `f10-partii` | iPh, ПК | ✅ iPh, ПК |

## 8. Киоск

| № | Было (прогон 2) | Что чинили с тех пор | Чем гнать | Устройства | Стало |
| --- | --- | --- | --- | --- | --- |
| 8-01 | ✅ iPh, And, ПК, iPad |  | `b33-k-dostup` | iPh, ПК | ✅ iPad боком, And |
| 8-02 | ✅ iPad, iPad верт., планшет And |  | `b33-g-k-tablet` | iPad, And | ✅ iPad, iPad боком, планшет |
| 8-03 | ✅ iPh, And, ПК, iPad |  | `b33-k-dostup` | iPad, And | ✅ iPad боком, And |
| 8-04 | ✅ iPh, And, ПК, iPad |  | `b33-k-dostup` | iPad, And | ✅ iPad боком, And |
| 8-05 | ✅ iPh, And, ПК, iPad |  | `b33-k-dostup` | iPad, And | ✅ iPad боком, And |
| 8-06 | ✅ iPh, And, ПК, iPad |  | `b33-k-dostup` | iPad, And | ✅ iPad боком, And |
| 8-07 | ✅ iPh, And, ПК, iPad |  | `b33-k-dostup` | iPad, And | ✅ iPad боком, And |
| 8-08 | ✅ iPad, And |  | `b33-k-dostup` | iPad, And | ✅ iPad боком, And |
| 8-09 | ✅ iPh, And, ПК, iPad |  | `b33-k-dostup` | iPh, ПК | ✅ iPad боком, And |
| 8-10 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-11 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-12 | ❌ iPad, And #1937 (счётчик обнуляется); продолжение с того же вопроса ✅ | #1937 (#2135) | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-13 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-14 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-15 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-16 | ✅ iPad, iPad верт., планшет And |  | `b33-g-k-start` | iPad, And | ✅ iPad, iPad боком, планшет |
| 8-17 | ✅ iPad, iPad верт., планшет And |  | `b33-g-k-start` | iPad, And | ✅ iPad, iPad боком, планшет |
| 8-18 | ❌ iPad, And #1937 (счётчик); новый порядок без «Кому будет книга?» ✅ | #1937 (#2135) | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-19 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-20 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-21 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-22 | ✅ iPad, iPad верт., планшет And |  | `b33-g-k-tablet` | iPad, And | ✅ iPad, iPad боком, планшет |
| 8-23 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-24 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-25 | — только на живом планшете: 20–30 минут живой речи |  | человек | iPad, And | — только на живом планшете: 20–30 минут живой речи |
| 8-26 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-27 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-28 | ❌ iPad, And #1941 (чужая книга ✅) | #1941 (#2135) | `b33-k-dostup` | iPad, And | ✅ iPad боком, And |
| 8-29 | ✅ iPad, And; на d6fbc4b вопросы шли по-русски (#2096), исправлено в PR #2097, повтор на 416ce24 |  | `b33-k-ekran` | iPad, And | ✅ iPad боком, And |
| 8-30 | ✅ iPad, And; на d6fbc4b вопросы и раздел шли по-русски (#2096), исправлено в PR #2097, повтор на 416ce24 |  | `b33-k-ekran` | iPad, And | ✅ iPad боком, And |
| 8-31 | ❌ iPad, And #1940 (битый логотип не меняется на название) | #1940 (#2130) | `b33-c-prochee`, `b33-k-ekran` | iPad, And | ✅ iPh, iPad боком, And, ПК |
| 8-32 | ✅ iPad, And |  | `b33-k-ekran` | iPad, And | ✅ iPad боком, And |
| 8-33 | ✅ iPad, And |  | `b33-k-ekran` | iPad, And | ✅ iPad боком, And |
| 8-34 | ✅ iPad, iPad верт., планшет And |  | `b33-g-k-show` | iPad, And | ✅ iPad, iPad боком, планшет |
| 8-35 | — только на живом планшете: целый день «Показа» |  | человек | iPad, And | — только на живом планшете: целый день «Показа» |
| 8-36 | ✅ And, iPad |  | `b33-k-ekran` | iPad, And | ✅ iPad боком, And |
| 8-37 | ✅ And, iPad |  | `b33-k-ekran` | iPad, And | ✅ iPad боком, And |
| 8-38 | ✅ And, iPad |  | `b33-k-ekran` | iPad, And | ✅ iPad боком, And |
| 8-39 | ✅ iPad, iPad верт., планшет And |  | `b33-g-k-show` | iPad, And | ✅ iPad, iPad боком, планшет |
| 8-40 | ✅ iPh, And, ПК, iPad |  | `b33-k-dostup` | iPad, And | ✅ iPad боком, And |
| 8-41 | ✅ iPad, And |  | `b33-k-dostup` | iPad, And | ✅ iPad боком, And |
| 8-42 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-43 | ✅ iPad, And, ПК |  | `b33-k-dostup` | iPad, And, ПК | ✅ iPad боком, And |
| 8-44 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-45 | ✅ And, iPad |  | `b33-k-pin` | iPad, And | ✅ iPad боком, And |
| 8-46 | ✅ And, iPad |  | `b33-k-pin` | iPad, And | ✅ iPad боком, And |
| 8-47 | ✅ And, iPad |  | `b33-k-pin` | iPad, And | ✅ iPad боком, And |
| 8-48 | ✅ And, iPad |  | `b33-k-pin` | iPad, And | ✅ iPad боком, And |
| 8-49 | ✅ And, iPad |  | `b33-k-pin` | iPad, And | ✅ iPad боком, And |
| 8-50 | ✅ iPad (горизонтально), And |  | `b33-g-k-archive`, `b33-g-k-v3` | iPad, And | ✅ iPad (горизонтально), And |
| 8-51 | ✅ ПК, iPad, планшет And |  | `b33-g-prod-show` | iPad, And | ✅ iPad боком, ПК, планшет |
| 8-52 | ✅ And, iPad |  | `b33-k-pin` | iPad, And | ✅ iPad боком, And |
| 8-53 | ✅ iPad, iPad верт., планшет And |  | `b33-g-k-show2` | iPad, And | ✅ iPad, iPad боком, планшет |
| 8-54 | ✅ iPad, And |  | `b33-k-dostup` | iPad, And | ✅ iPad боком, And |
| 8-N01 | ✅ And, iPad |  | `b33-k-kniga` | iPad, And | ✅ iPad боком, And |
| 8-N02 | ✅ iPad, iPad верт., планшет And |  | `b33-g-k-question` | iPad, And | ✅ iPad, iPad боком, планшет |
| 8-N03 | ✅ And, iPad |  | `b33-k-pin` | iPad, And | ✅ iPad боком, And |
| 8-N04 | — досмотр #2093 |  | своим шагом | iPad, And | — досмотр #2093 |
| 8-N05 | ✅ And, iPad, планшет And |  | `b7-planshet`, `b33-k-ekran` | iPad, And | ✅ iPad боком, And, планшет |
| 8-N06 | — досмотр #2093 |  | своим шагом | iPad | — досмотр #2093 |

## 10. Админка

| № | Было (прогон 2) | Что чинили с тех пор | Чем гнать | Устройства | Стало |
| --- | --- | --- | --- | --- | --- |
| 10-01 | ✅ iPh, And, ПК |  | `b33-g-staff` | iPh, ПК | ✅ iPh, And, ПК |
| 10-02 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-03 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-04 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-05 | ✅ iPh, ПК |  | `b33-a-prod` | iPh, ПК | ✅ iPh, ПК |
| 10-06 | ✅ iPh, And, ПК |  | `b33-g-staff` | iPh, ПК | ✅ iPh, And, ПК |
| 10-07 | ✅ iPh, ПК (#2000 исправлена: карточек семей у лаборатории нет) |  | `b33-a-dop` | iPh, ПК | ✅ iPh, ПК |
| 10-08 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-09 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-10 | ❌ iPh, ПК #1950 (запись больше 2 МБ); остальное ✅ | #1950 | `b33-a-vhod` | ПК | ✅ iPh, ПК; запись больше 2 МБ (#1950) закрыта решением Данила без правки |
| 10-11 | ✅ ПК; — iPh: cookie предпросмотра Secure, на стенде без https не хранится |  | `b33-a-vhod` | iPh, ПК | ✅ ПК; — iPh: cookie предпросмотра Secure, на стенде без https не хранится |
| 10-12 | ✅ iPh, ПК |  | `b33-a-prod` | iPh, ПК | ✅ iPh, ПК |
| 10-13 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-14 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-15 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-16 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-17 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-18 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-19 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-20 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-21 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-22 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-23 | ✅ iPh, ПК |  | `b33-a-vhod` | ПК | ✅ iPh, ПК |
| 10-24 | ✅ iPh, ПК |  | `b33-a-vhod` | ПК | ✅ iPh, ПК |
| 10-25 | ✅ iPh, ПК |  | `b33-a-vhod` | iPh, ПК | ✅ iPh, ПК |
| 10-26 | ✅ iPh, And, ПК |  | `b33-g-staff` | iPh, ПК | ✅ iPh, And, ПК |
| 10-27 | ✅ iPh, ПК |  | `b33-a-vhod` | ПК | ✅ iPh, ПК |
| 10-28 | ✅ iPh, ПК |  | `b33-a-semyi` | iPh, ПК | ✅ iPh, ПК |
| 10-29 | ✅ iPh, ПК |  | `b33-a-prod` | iPh, ПК | ✅ iPh, ПК |
| 10-30 | ✅ iPh, ПК |  | `b33-a-semyi` | iPh, ПК | ✅ iPh, ПК |
| 10-31 | ✅ iPh, ПК |  | `b33-a-semyi` | iPh, ПК | ✅ iPh, ПК |
| 10-32 | ✅ iPh, ПК |  | `b33-a-semyi` | iPh, ПК | ✅ iPh, ПК |
| 10-33 | ✅ iPh, ПК |  | `b33-a-semyi` | iPh, ПК | ✅ iPh, ПК |
| 10-34 | ✅ iPh, ПК |  | `b33-a-semyi` | iPh, ПК | ✅ iPh, ПК |
| 10-35 | ✅ iPh, ПК |  | `b33-a-semyi` | iPh, ПК | ✅ iPh, ПК |
| 10-36 | ✅ iPh, ПК |  | `b33-a-semyi` | iPh, ПК | ✅ iPh, ПК |
| 10-37 | ✅ iPh, ПК |  | `b33-a-semyi` | iPh, ПК | ✅ iPh, ПК |
| 10-38 | ✅ iPh, ПК |  | `b33-a-semyi` | iPh, ПК | ✅ iPh, ПК |
| 10-39 | ✅ iPh, ПК |  | `b3-1-g14`, `b33-g-admin` | iPh, ПК | ✅ iPh, ПК |
| 10-40 | ✅ iPh, And, ПК |  | `b3-1-g10`, `b3-1-g14`, `b33-g-admin`, `b33-g-perf` | iPh, ПК | ✅ iPh, And, ПК |
| 10-41 | ✅ iPh, ПК |  | `b33-a-super` | ПК | ✅ iPh, ПК |
| 10-42 | ✅ iPh, ПК |  | `b33-a-super` | ПК | ✅ iPh, ПК |
| 10-43 | ✅ iPh, ПК (#2003 исправлена: номер вводить не нужно) |  | `b33-a-semyi` | iPh, ПК | ✅ iPh, ПК |
| 10-44 | ✅ iPh, ПК |  | `b33-a-glavy` | ПК | ✅ iPh, ПК |
| 10-45 | ✅ iPh, ПК |  | `b33-a-glavy` | iPh, ПК | ✅ iPh, ПК |
| 10-46 | ✅ iPh, ПК |  | `b33-a-glavy` | ПК | ✅ iPh, ПК |
| 10-47 | ✅ iPh, ПК |  | `b33-a-promo` | iPh, ПК | ✅ iPh, ПК |
| 10-48 | ✅ iPh, ПК |  | `b33-a-promo` | iPh, ПК | ✅ iPh, ПК |
| 10-49 | ✅ iPh, ПК |  | `b33-a-promo` | iPh, ПК | ✅ iPh, ПК |
| 10-50 | ✅ iPh, ПК |  | `b33-a-promo` | iPh, ПК | ✅ iPh, ПК |
| 10-51 | ✅ iPh, ПК |  | `b33-a-prod` | iPh, ПК | ✅ iPh, ПК |
| 10-52 | ✅ iPh, ПК |  | `b33-a-super` | ПК | ✅ iPh, ПК |
| 10-53 | ✅ iPh, ПК |  | `b33-a-raznoe` | iPh, ПК | ✅ iPh, ПК |
| 10-54 | ✅ iPh, ПК |  | `b33-a-prod` | ПК | ✅ iPh, ПК |
| 10-55 | ✅ iPh, ПК |  | `b33-a-raznoe` | iPh, ПК | ✅ iPh, ПК |
| 10-56 | ✅ iPh, ПК |  | `b33-a-raznoe` | iPh, ПК | ✅ iPh, ПК |
| 10-57 | ✅ iPh, ПК |  | `b33-a-glavy` | ПК | ✅ iPh, ПК |
| 10-58 | ✅ iPh, ПК |  | `b33-a-raznoe` | iPh, ПК | ✅ iPh, ПК |
| 10-59 | ✅ iPh, ПК |  | `b33-a-prod` | ПК | ✅ iPh, ПК |
| 10-60 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | ПК | ✅ iPh, iPad боком, And, ПК |
| 10-61 | ✅ iPh, And, ПК |  | `b33-c-zayavka` | iPh, ПК | ✅ iPh, ПК |
| 10-62 | ✅ iPh, And, ПК |  | `b33-g-apply` | iPh, ПК | ✅ iPh, And, ПК |
| 10-63 | ✅ iPh, ПК |  | `b33-a-raznoe` | iPh, ПК | ✅ iPh, ПК |
| 10-64 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | iPh, ПК | ✅ iPh, iPad боком, And, ПК |
| 10-65 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi`, `b33-c-prochee` | iPh, ПК | ✅ iPh, iPad боком, And, ПК |
| 10-66 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | iPh, ПК | ✅ iPh, iPad боком, And, ПК |
| 10-67 | ✅ iPh, And, ПК |  | `b33-c-knigi` | iPh, ПК | ✅ iPh, ПК |
| 10-68 | ✅ iPh, And, ПК |  | `b33-c-knigi` | iPh, ПК | ✅ iPh, ПК |
| 10-69 | ✅ iPh, And, ПК |  | `b33-c-dengi` | iPh, ПК | ✅ iPh, ПК |
| 10-70 | ✅ iPh, And, ПК |  | `b33-c-dengi` | iPh, ПК | ✅ iPh, ПК |
| 10-71 | ✅ iPh, And, ПК, iPad |  | `b33-c-lyudi` | iPh, ПК | ✅ iPh, iPad боком, And, ПК |
| 10-72 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | iPh, ПК | ✅ iPh, iPad боком, And, ПК |
| 10-73 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | iPh, ПК | ✅ iPh, iPad боком, And, ПК |
| 10-74 | ✅ iPh, And, ПК, iPad |  | `b33-c-prochee` | iPh, ПК | ✅ iPh, iPad боком, And, ПК |
| 10-75 | ✅ iPh, ПК |  | `b33-a-kachestvo` | iPh, ПК | ✅ iPh, ПК |
| 10-76 | ✅ iPh, ПК |  | `b33-a-kachestvo` | ПК | ✅ iPh, ПК |
| 10-77 | ✅ iPh, ПК |  | `b33-a-kachestvo` | ПК | ✅ iPh, ПК |
| 10-78 | — деньги ИИ, кнопку не нажимали; лимит $2 на прогон виден до нажатия |  | `b33-a-kachestvo` | ПК | — деньги ИИ, кнопку не нажимали; лимит $2 на прогон виден до нажатия |
| 10-79 | ✅ iPh, ПК |  | `b33-a-kachestvo` | iPh, ПК | ✅ iPh, ПК |
| 10-80 | ✅ iPh, ПК |  | `b33-a-kachestvo` | ПК | ✅ iPh, ПК |
| 10-81 | ✅ iPh, ПК |  | `b33-a-kachestvo` | ПК | ✅ iPh, ПК |
| 10-82 | ✅ iPh, ПК |  | `b33-a-kachestvo` | ПК | ✅ iPh, ПК |
| 10-83 | ✅ iPh, ПК |  | `b33-a-kachestvo` | ПК | ✅ iPh, ПК |
| 10-84 | ✅ iPh, ПК |  | `b33-a-kachestvo` | ПК | ✅ iPh, ПК |
| 10-85 | ✅ iPh, ПК |  | `b33-a-prod` | ПК | ✅ iPh, ПК |
| 10-86 | ✅ iPh, ПК |  | `b33-a-yazyki` | iPh, ПК | ✅ iPh, ПК |
| 10-87 | ✅ iPh, ПК |  | `b3-1-g14`, `b33-g-admin` | iPh, ПК | ✅ iPh, ПК |
| 10-88 | ✅ iPh, ПК |  | `b33-a-yazyki` | iPh, ПК | ✅ iPh, ПК |
| 10-89 | ✅ iPh, ПК |  | `b33-a-yazyki` | ПК | ✅ iPh, ПК |
| 10-90 | ✅ iPh, ПК |  | `b33-a-yazyki` | ПК | ✅ iPh, ПК |
| 10-91 | ✅ iPh, ПК |  | `b33-a-yazyki` | ПК | ✅ iPh, ПК |
| 10-92 | ✅ iPh, ПК |  | `b33-a-yazyki` | iPh, ПК | ✅ iPh, ПК |
| 10-93 | ✅ iPh, ПК |  | `b33-a-yazyki` | ПК | ✅ iPh, ПК |
| 10-94 | ✅ iPh, ПК |  | `b33-a-yazyki` | ПК | ✅ iPh, ПК |
| 10-95 | ✅ iPh, ПК |  | `b33-a-prod` | ПК | ✅ iPh, ПК |
| 10-96 | ✅ iPh, ПК |  | `b33-a-golos` | ПК | ✅ iPh, ПК |
| 10-97 | ✅ iPh, ПК |  | `b33-a-golos` | ПК | ✅ iPh, ПК |
| 10-98 | ✅ iPh, ПК |  | `b33-a-golos` | ПК | ✅ iPh, ПК |
| 10-99 | ✅ iPh, ПК |  | `b33-a-golos` | ПК | ✅ iPh, ПК |
| 10-100 | ✅ iPh, ПК |  | `b33-a-golos` | iPh, ПК | ✅ iPh, ПК |
| 10-101 | ✅ iPh, ПК |  | `b33-a-golos` | iPh, ПК | ✅ iPh, ПК |
| 10-102 | ❌ iPh, ПК #1991 (сброс отбора); остальное ✅ | #1991 | `b33-a-golos` | iPh, ПК | ✅ iPh, ПК; сброс отбора (#1991) закрыт решением Данила без правки |
| 10-103 | ✅ iPh, ПК |  | `b33-a-golos` | ПК | ✅ iPh, ПК |
| 10-104 | ✅ iPh, ПК |  | `b33-a-golos` | ПК | ✅ iPh, ПК |
| 10-N01 | ✅ iPh, ПК |  | `n3-adminka` | iPh, ПК | ✅ iPh, ПК |
| 10-N02 | ✅ iPh, ПК |  | `n3-adminka` | iPh, ПК | ✅ iPh, ПК |
| 10-N03 | ✅ iPh, ПК |  | `n3-adminka` | iPh, ПК | ✅ iPh, ПК |
| 10-N04 | ✅ iPh, ПК |  | `n3-adminka` | iPh, ПК | ✅ iPh, ПК |
| 10-N05 | ✅ iPh, ПК |  | `b33-a-super`, `b33-a-raznoe` | ПК, iPh | ✅ iPh, ПК |
| 10-N06 | — досмотр #2093 |  | своим шагом, только на моках | ПК | — досмотр #2093 |
| 10-N07 | — досмотр #2093 |  | своим шагом | ПК | — досмотр #2093 |
| 10-N08 | ✅ iPh, ПК |  | `b33-a-vhod` | ПК, iPh | ✅ iPh, ПК |
| 10-N09 | — досмотр #2093 |  | своим шагом | ПК | — досмотр #2093 |
| 10-N10 | — досмотр #2093 |  | своим шагом | ПК | — досмотр #2093 |
| 10-N11 | — досмотр #2093 |  | unit; своим шагом | ПК | — досмотр #2093 |
| 10-N12 | — новая: `/admin/show` открывает только суперадмин, остальным сотрудникам отказ; перемена списка свежим кодом — unit | Ф3 (#2118) | `b33-g-staff` | iPh, And, ПК | ✅ iPh, And, ПК |
| 10-N13 | — новая: смена недоступной почты: заявка сотрудника → код человека → подтверждает другой сотрудник | Ф9 (#2134, #2138) | `b33-g-staff` | iPh, And, ПК | ✅ iPh, And, ПК |

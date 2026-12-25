# Повторный прогон · Родня и аккаунт

218 прежних строк и 18 строк о новом поведении. Как гнать и как отмечать — [README](README.md). Что делать и чего ждать — строка с тем же номером в [COVERAGE.md](../COVERAGE.md).

> **Первыми, пока в Алматы с 9 до 21** (04:00–16:00 UTC): строки 9-50 и 9-17. Ночью письма семье не уходят, сценарий ничего не проверит.

## Сначала: письма днём

| № | Было | Задача тогда и что теперь иначе | Чем гнать | Устройства | Стало |
| --- | --- | --- | --- | --- | --- |
| 9-50 | — письма уходят только с 9 до 21 по Алматы, прогон шёл ночью: ночью не ушло ни одного. Повторить днём |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-17 | ✅ iPh, And, ПК; «отписавшемуся не пишем» прогнано ночью, повторить днём |  | `b32-akkaunt`, `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |

## 3. Несколько книг, древо, «Это один человек?»

| № | Было | Задача тогда и что теперь иначе | Чем гнать | Устройства | Стало |
| --- | --- | --- | --- | --- | --- |
| 3-01 | ✅ iPh, And, ПК |  | `b32-knigi` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-02 | ✅ iPh, iPad, And, ПК |  | `b32-knigi` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-03 | ✅ iPh, iPad, And, ПК |  | `b32-knigi` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-04 | ✅ iPh, iPad, And, ПК |  | `b32-knigi` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-05 | ✅ iPh, And, ПК |  | `b32-knigi` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-06 | — на стенде и staging один регион хранения, второй не включён |  | на стенде нельзя | iPh, ПК | — на стенде и staging один регион хранения, второй не включён |
| 3-07 | ✅ iPh, And, ПК |  | `b32-bez-menu` | iPh, ПК | ✅ iPh, And, ПК |
| 3-08 | ✅ iPh, And, ПК |  | `b32-prod` | iPh | ✅ iPh, And, ПК |
| 3-09 | ✅ iPh, iPad, And, ПК |  | `b32-knigi` | iPh, iPad, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-10 | ✅ iPh, iPad, And, ПК |  | `b32-knigi` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-11 | ✅ iPh, iPad, And, ПК |  | `b32-knigi` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-12 | ✅ iPh, iPad, And, ПК |  | `b32-knigi` | iPh, iPad, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-13 | ✅ iPh, iPad, And, ПК; микрофон искусственный |  | `b32-knigi` | iPh, iPad, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-14 | ✅ iPh, iPad, And, ПК |  | `b32-knigi` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-15 | ✅ iPh, iPad, And, ПК |  | `b32-knigi` | iPh | ✅ iPh, iPad, And, ПК |
| 3-16 | ✅ iPh, iPad, And, ПК; заглушка ИИ |  | `b32-drevo` | iPh, iPad, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-17 | ❌ iPh, iPad, And, ПК #1936 | #1936 открыта | `b32-drevo` | iPh, And, ПК | ❌ iPh, iPad, And, ПК #1936 |
| 3-18 | ✅ iPh, iPad, And, ПК; щипок — нужен настоящий телефон |  | `b32-drevo` | iPh, iPad, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-19 | ✅ iPh, iPad, And, ПК |  | `b32-drevo` | iPh, iPad, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-20 | ✅ iPh, iPad, And, ПК |  | `b32-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-21 | ❌ iPh, iPad, And, ПК #1926 | #1926 закрыта (PR #2049) | `b32-drevo`, `b32-podozreniya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК; починено, #2103 |
| 3-22 | ✅ iPh, iPad, And, ПК |  | `b32-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-23 | ✅ iPh, iPad, And, ПК |  | `b32-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-24 | ✅ iPh, iPad, And, ПК |  | `b32-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-25 | ❌ iPh, iPad, And, ПК #1926 | #1926 закрыта (PR #2049) | `b32-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-26 | ✅ iPh, iPad, And, ПК; текст ошибки фото мелкий, 12 px |  | `b32-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-27 | ✅ iPh, iPad, And, ПК |  | `b32-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-28 | ✅ iPh, iPad, And, ПК |  | `b32-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-29 | ✅ iPh, iPad, And, ПК; заглушка ИИ; понимание родства — живой ИИ |  | `b32-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-30 | ✅ iPh, iPad, And, ПК |  | `b32-drevo` | iPh | ✅ iPh, iPad, And, ПК |
| 3-31 | ✅ iPh, iPad, And, ПК |  | `b32-drevo` | ПК | ✅ iPh, iPad, And, ПК |
| 3-32 | ✅ iPh, iPad, And, ПК |  | `b32-drevo` | ПК | ✅ iPh, iPad, And, ПК |
| 3-33 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, iPad, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-34 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-35 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-36 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-37 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-38 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-39 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-40 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-41 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-42 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-43 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-44 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-45 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-46 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-47 | ✅ iPh, And |  | `b32-bez-roda`, `b32-prod`, `b32-semya` | iPh | ✅ iPh, And, ПК |
| 3-48 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-49 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-50 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-51 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-52 | ✅ iPh, iPad, And, ПК |  | `b32-semya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-53 | ✅ iPh, And; для одной семьи флаг не выключить #1930 |  | `b32-bez-menu`, `b32-semya` | iPh | ✅ iPh, And, ПК |

### 3. Новое поведение

| № | Кто | Что сделать → чего ждём | Чем гнать | Устройства | Стало |
| --- | --- | --- | --- | --- | --- |
| 3-N01 | семья | Муж и жена из чужого рассказа → не в древе рассказчика, ждут в «Ещё в рассказах» | `b32-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 3-N02 | семья | «+ ещё N» в древе → нажимается пальцем при любом масштабе (48×48) | своим шагом | iPh, And | — досмотр #2093 |
| 3-N03 | семья | Имя с маленькой буквы или в другом падеже в рассказе → тот же человек, а не новый | своим шагом; живой ИИ — после 1 января | iPh | — досмотр #2093 |
| 3-N04 | владелец | Два нажатия подряд «Добавить» человека → один человек | своим шагом | iPh | — досмотр #2093 |

## 4. Род

| № | Было | Задача тогда и что теперь иначе | Чем гнать | Устройства | Стало |
| --- | --- | --- | --- | --- | --- |
| 4-01 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-02 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-03 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-04 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-05 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-06 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-07 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-08 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-09 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-10 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-11 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-12 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-13 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-14 | ✅ iPh, And, ПК; «Отдельный Род» предлагают раньше, на приглашении |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-15 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-16 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-17 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-18 | ❌ iPh, iPad, And, ПК #1938 | #1938 открыта | `b32-rod-drevo` | iPh, iPad, And, ПК | ❌ iPh, iPad, And, ПК #1938 |
| 4-19 | ✅ iPh, And, ПК |  | `b32-rod-drevo`, `b32-strogo` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-20 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-21 | ✅ iPh, And, ПК |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-22 | ✅ iPh, And, ПК; попутно #1938 |  | `b32-rod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-23 | ✅ iPh, iPad, And, ПК |  | `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-24 | ✅ iPh, iPad, And, ПК; попутно #1938 |  | `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-25 | ✅ iPh, iPad, And, ПК |  | `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-26 | ✅ iPh, And, ПК |  | `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-27 | ✅ iPh, And, ПК |  | `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-28 | ✅ iPh, And, ПК |  | `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-29 | ✅ iPh, And, ПК |  | `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-30 | ✅ iPh, And, ПК |  | `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-31 | ✅ iPh, And, ПК |  | `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-32 | ✅ iPh, And, ПК |  | `b32-rod`, `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-33 | ✅ iPh, And, ПК |  | `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-34 | ✅ iPh, And, ПК |  | `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-35 | ✅ iPh, And, ПК |  | `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-36 | ✅ iPh, And, ПК |  | `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-37 | ✅ iPh, And, ПК |  | `b32-rod`, `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-38 | ✅ iPh, And, ПК |  | `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-39 | ✅ iPh, And, ПК |  | `b32-rod-drevo` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 4-40 | — на стенде и staging один регион хранения, книгу некуда перевезти |  | на стенде нельзя | ПК | — на стенде и staging один регион хранения, книгу некуда перевезти |
| 4-41 | ✅ iPh, And, ПК |  | `b32-bez-roda`, `b32-prod`, `b32-rod` | iPh | ✅ iPh, And, ПК |
| 4-42 | ✅ iPh, And, ПК; письма из журнала стенда |  | `b32-rod-drevo` | iPh, ПК | ✅ iPh, iPad, And, ПК |
| 4-43 | ✅ iPh, And, ПК; письма из журнала стенда |  | `b32-rod-drevo` | iPh | ✅ iPh, iPad, And, ПК |
| 4-44 | ✅ iPh, And, ПК; языки на месте; звучание — нужен носитель |  | `b32-rod-drevo` | iPh | ✅ iPh, iPad, And, ПК |
| 4-45 | ✅ iPh, And, ПК |  | `b32-oplata` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-46 | ✅ iPh, And, ПК |  | `b32-oplata` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-47 | ✅ iPh, And, ПК |  | `b32-oplata` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-48 | ✅ iPh, And, ПК |  | `b32-oplata` | iPh, And, ПК | ✅ iPh, And, ПК |
| 4-49 | ✅ iPh, And, ПК |  | `b32-bez-menu` | iPh | ✅ iPh, And, ПК |

### 4. Новое поведение

| № | Кто | Что сделать → чего ждём | Чем гнать | Устройства | Стало |
| --- | --- | --- | --- | --- | --- |
| 4-N01 | старейшина | Два нажатия подряд в «Роде» на медленной связи → одно действие, кнопка «Сохраняем…» | своим шагом | iPh | — досмотр #2093 |
| 4-N02 | родня | Отказ сервера в «Роде» → причина словами рядом с кнопкой, введённое на месте | своим шагом | iPh, ПК | — досмотр #2093 |

## 9. Аккаунт

| № | Было | Задача тогда и что теперь иначе | Чем гнать | Устройства | Стало |
| --- | --- | --- | --- | --- | --- |
| 9-01 | ✅ iPh, And, ПК | `steps_forward`: код проверяется сам после 6-й цифры | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-02 | — нужна настоящая почта: стенд писем наружу не шлёт |  | человек | iPh, And, ПК | — нужна настоящая почта: стенд писем наружу не шлёт |
| 9-03 | ✅ iPh, And, ПК |  | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-04 | ✅ iPh, And, ПК |  | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-05 | ❌ iPh, iPad, And, ПК #1909 | #1909 закрыта (PR #2062) | `b32-podozreniya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-06 | ✅ iPh, And, ПК |  | `b32-prod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-07 | — нужен живой аккаунт Google |  | человек | iPh, And, ПК | — нужен живой аккаунт Google |
| 9-08 | ✅ iPh, And, ПК; только «кнопки нет»; остальное — нужен живой Google |  | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-09 | — на стенде и staging один регион, вход между адресами не вызвать |  | на стенде нельзя | iPh, And, ПК | — на стенде и staging один регион, вход между адресами не вызвать |
| 9-10 | ✅ iPh, And, ПК |  | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-11 | ✅ iPh, And, ПК |  | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-12 | ✅ iPh, And, ПК |  | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-13 | ❌ iPh, And, ПК #1906; письмо из журнала стенда | #1906 закрыта (PR #2058) — «Эта ссылка устарела»: кнопка «Войти почтой» и адрес поддержки | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, iPad, And, ПК; починено, #2103 |
| 9-14 | ✅ iPh, And, ПК |  | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-15 | ✅ iPh, And, ПК |  | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-16 | ✅ iPh, And, ПК |  | `b32-bez-menu` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-18 | ❌ iPh, iPad, And, ПК #1933 | #1933 открыта | `b32-akkaunt`, `b32-podozreniya` | iPh, And, ПК | ❌ iPh, And, ПК #1933 |
| 9-19 | ✅ iPh, And, ПК |  | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-20 | ✅ iPh, And, ПК |  | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-21 | ✅ iPh, And, ПК; ожидание на кнопке в секундах, в тексте в минутах |  | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-22 | — нужны настоящие ящики: стенд писем наружу не шлёт |  | человек | iPh, And, ПК | — нужны настоящие ящики: стенд писем наружу не шлёт |
| 9-23 | ✅ iPh, And, ПК |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-24 | ✅ iPh, And, ПК |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-25 | ✅ iPh, And, ПК; попутно #1973 |  | `b32-kabinet`, `b32-priglasili` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-26 | ✅ iPh, And, ПК |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-27 | ✅ iPh, And, ПК; попутно #1906 |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-28 | ✅ iPh, And, ПК |  | `b32-kabinet`, `b32-priglasili` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-29 | ✅ iPh, And, ПК |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-30 | ✅ iPh, And, ПК |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-31 | ✅ iPh, And, ПК |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-32 | ✅ iPh, And, ПК |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-33 | ✅ iPh, And, ПК; письмо из журнала стенда |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-34 | ✅ iPh, And, ПК; попутно #1919 |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-35 | ✅ iPh, And, ПК |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-36 | ✅ iPh, And, ПК |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-37 | ✅ iPh, And, ПК; письма из журнала стенда |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-38 | ✅ iPh, And, ПК |  | `b32-bez-menu` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-39 | ✅ iPh, And, ПК |  | `b32-akkaunt`, `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-40 | ✅ iPh, And, ПК |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-41 | ❌ iPh, iPad, And, ПК #1927 | #1927 закрыта (PR #2049) | `b32-podozreniya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-42 | ✅ iPh, And, ПК; попутно #1919 |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-43 | ✅ iPh, And, ПК; попутно #1919; письмо из журнала стенда |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-44 | ✅ iPh, And, ПК |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-45 | ✅ iPh, And, ПК |  | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-46 | ✅ iPh, And, ПК; письмо из журнала стенда |  | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-47 | ✅ iPh, And, ПК | шаг в админке идёт по новому меню и адресам | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-48 | ✅ iPh, And, ПК |  | `b32-akkaunt` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-49 | ✅ iPh, And, ПК; письма из журнала стенда |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-51 | ✅ iPh, And, ПК; письма из журнала стенда |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 9-52 | ✅ iPh, And, ПК |  | `b32-bez-menu` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-53 | ✅ iPh, And, ПК; письма из журнала стенда | шаг в админке идёт по новому меню и адресам | `b32-oplata` | ПК | ✅ iPh, And, ПК |
| 9-54 | ✅ iPh, And, ПК; светлая тема на 6 языках, тёмная на ru и ko; почтовые программы — нужна настоящая почта | шаг в админке идёт по новому меню и адресам | `b32-kabinet` | ПК | ✅ iPh, iPad, And, ПК |
| 9-55 | ✅ iPh, And, ПК |  | `b32-kabinet` | ПК | ✅ iPh, iPad, And, ПК |

### 9. Новое поведение

| № | Кто | Что сделать → чего ждём | Чем гнать | Устройства | Стало |
| --- | --- | --- | --- | --- | --- |
| 9-N01 | гость | `steps_forward`: код из письма входит сам после шестой цифры; неверный → одна попытка, дальше кнопка | `n1-vpered` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-N02 | гость | Код на почту, сервер молчит → «Дольше обычного», через 45 секунд причина и живая кнопка | `n2-svyaz` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-N03 | гость | Отказ сервера на код → текст над кнопкой, `role="alert"` | `n2-svyaz` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-N04 | владелец | Медленный интернет в кабинете → «Сохраняем…», второй раз не нажимается, ширина кнопки та же | `n2-svyaz` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-N05 | владелец | Обрыв связи в кабинете → причина над кнопкой, «Попробовать ещё раз» сохраняет | `n2-svyaz` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-N06 | владелец | «Выйти» без сети → «Выйти не получилось», человек понимает, что ещё внутри | `n2-vyhod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-N07 | владелец | Почта недоступна → в кабинете прямо сказано: сменить через поддержку | своим шагом | iPh, ПК | — досмотр #2093 |
| 9-N08 | владелец | Открыл приглашение, вошёл не той почтой → «Войти другой почтой» сначала выходит, потом зовёт войти | `n2-vyhod` | iPh, And, ПК | ✅ iPh, And, ПК |
| 9-N09 | гость | Устаревшая ссылка → «Войти почтой» и адрес поддержки, на который можно нажать | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |

## 11. Плохие условия

| № | Было | Задача тогда и что теперь иначе | Чем гнать | Устройства | Стало |
| --- | --- | --- | --- | --- | --- |
| 11-01 | ❌ iPh, And, ПК #1909; запись цела, рассказ один | #1909 закрыта (PR #2062) — `send_on_done`: после «Готово» 10 секунд «Отправляем… Отменить», потом рассказ уходит сам. Наши сценарии отсчёт держат, сам отсчёт проверяет `n1-gotovo` | `b32-zapis` | iPh, And | ✅ iPh, And, ПК |
| 11-02 | ❌ iPh, And, ПК #1909; запись цела, рассказ один | #1909 закрыта (PR #2062) | `b32-zapis` | iPh, And | ✅ iPh, And, ПК |
| 11-03 | ✅ iPh, And, ПК; сказано «Не получилось», причина (нет связи) не названа |  | `b32-zapis` | iPh, And | ✅ iPh, And, ПК |
| 11-04 | ❌ iPh, iPad, And #1909; запись цела | #1909 закрыта (PR #2062) | `b32-planshet` | iPad, And | ✅ iPh, iPad, And |
| 11-05 | ✅ iPh, iPad, And; на телефонах ответ ниже экрана |  | `b32-planshet` | iPad, And | ❌ iPh, And #2100; и планшет боком |
| 11-06 | ❌ iPh, iPad, And #1940 | #1940 открыта | `b32-planshet` | iPad, And | ❌ iPh, iPad, And #1940 |
| 11-07 | ❌ iPh, iPad, And, ПК #1909 | #1909 закрыта (PR #2062) | `b32-planshet`, `b32-podozreniya` | iPh, iPad, And | ✅ iPh, iPad, And, ПК |
| 11-08 | ❌ iPh, iPad, And, ПК #1909; и #1944 | #1909 закрыта (PR #2062); #1944 открыта | `b32-oplata`, `b32-podozreniya` | iPh, And, ПК | ❌ iPh, And, ПК #1944 |
| 11-09 | ✅ iPh, And, ПК; заказ один; попутно #1909 |  | `b32-oplata` | iPh, And, ПК | ✅ iPh, And, ПК |
| 11-10 | ❌ iPh, iPad, And, ПК #1926; и #1909 | #1926 закрыта (PR #2049); #1909 закрыта (PR #2062) | `b32-podozreniya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 11-11 | ❌ iPh, And, ПК #1929 | #1929 закрыта (PR #2049) | `b32-dannye` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 11-12 | ❌ iPh, And, ПК #1929 | #1929 закрыта (PR #2049) | `b32-tsentr` | ПК, iPh | ✅ iPh, And, ПК |
| 11-13 | ❌ iPh, And, ПК #1972 | #1972 закрыта (PR #2030) | `b32-zapis` | iPh, And, ПК | ✅ iPh, And, ПК |
| 11-14 | ✅ iPh, And, ПК |  | `b32-zapis` | iPh, And | ✅ iPh, And, ПК |
| 11-15 | ✅ iPh, And, ПК |  | `b32-zapis` | iPh, And | ✅ iPh, And, ПК |
| 11-16 | ❌ iPh, iPad, And, ПК #1928 | #1928 закрыта (PR #2049) — шаг в админке идёт по новому меню и адресам | `b32-podozreniya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 11-17 | ✅ iPh, And, ПК; микрофон искусственный |  | `b32-zapis` | iPh, And | ✅ iPh, And, ПК |
| 11-18 | ❌ iPh, iPad, And, ПК #1908 | #1908 закрыта (PR #2030) | `b32-podozreniya` | iPh, And | ✅ iPh, iPad, And, ПК |
| 11-19 | ❌ iPh, iPad, And #1937 | #1937 открыта | `b32-planshet` | iPad, And | ❌ iPh, iPad, And #1937 |
| 11-20 | ✅ iPh, And, ПК | `start_short`: языки и традиции одной строкой «Подобрали так — верно?» → «Изменить»; год, место, фото и дата подарка свёрнуты | `b32-dannye` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 11-21 | ✅ iPh, And, ПК |  | `b32-oplata` | iPh, And, ПК | ✅ iPh, And, ПК |
| 11-22 | ✅ iPh, And, ПК; заглушка ИИ |  | `b32-oplata` | iPh, And, ПК | ✅ iPh, And, ПК |
| 11-23 | ✅ iPh, And, ПК |  | `b32-dannye` | iPh, And | ✅ iPh, iPad, And, ПК |
| 11-24 | ✅ iPh, And, ПК |  | `b32-kabinet` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 11-25 | ✅ iPh, And, ПК | `start_short`: языки и традиции одной строкой «Подобрали так — верно?» → «Изменить»; год, место, фото и дата подарка свёрнуты | `b32-dannye` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 11-26 | ✅ iPh, And, ПК | `send_on_done`: после «Готово» 10 секунд «Отправляем… Отменить», потом рассказ уходит сам. Наши сценарии отсчёт держат, сам отсчёт проверяет `n1-gotovo` | `b32-zapis` | iPh, And | ✅ iPh, And, ПК |
| 11-27 | ✅ iPh, And, ПК |  | `b32-oplata` | iPh, And, ПК | ✅ iPh, And, ПК |
| 11-28 | ❌ iPh, And, ПК #1999; и #1944: купленная сказка снова закрыта | #1999 открыта; #1944 открыта | `b32-oplata` | iPh, And, ПК | ❌ iPh, And, ПК #1999, #1944 |
| 11-29 | ✅ iPh, And, ПК |  | `b32-oplata` | iPh, And, ПК | ✅ iPh, And, ПК |
| 11-30 | ✅ iPh, And, ПК | `steps_forward`: первый PDF собирается сам, один раз | `b32-oplata` | iPh, And, ПК | ✅ iPh, And, ПК |
| 11-31 | ❌ iPh, iPad, And, ПК #1924 | #1924 закрыта (PR #2041) | `b32-podozreniya` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 11-32 | ✅ iPh, And, ПК |  | `b32-dannye` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 11-33 | ❌ iPh, iPad, And, ПК #1922 | #1922 закрыта (PR #2041) | `b32-podozreniya`, `b32-tsentr` | ПК, iPh | ✅ iPh, iPad, And, ПК |
| 11-34 | ✅ iPh, iPad, And |  | `b32-planshet` | iPad, And | ✅ iPh, iPad, And |
| 11-35 | ❌ iPh, And, ПК #1973 | #1973 закрыта (PR #2041) | `b32-akkaunt`, `b32-dannye` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 11-36 | ✅ iPh, iPad, ПК | шаг в админке идёт по новому меню и адресам | `b32-admin` | ПК | ✅ iPh, iPad, ПК |
| 11-37 | ❌ iPh, And, ПК #1943 | #1943 закрыта (PR #2048) — после оплаты — сразу страница книги с карточкой «Спасибо», допродажи там; `pay_one_screen`: один экран, код, печать и подарок свёрнуты | `b32-oplata` | iPh, And, ПК | ✅ iPh, And, ПК |
| 11-38 | ✅ iPh, And, ПК | `send_on_done`: после «Готово» 10 секунд «Отправляем… Отменить», потом рассказ уходит сам. Наши сценарии отсчёт держат, сам отсчёт проверяет `n1-gotovo` | `b32-zapis` | iPh, And | ✅ iPh, And, ПК |
| 11-39 | ❌ iPh, And, ПК #1974 | #1974 открыта | `b32-dannye` | And | ❌ iPh, iPad, And, ПК #1974 |
| 11-40 | ❌ iPh, iPad, And #1976 | #1976 открыта | `b32-planshet` | iPad, And | ❌ iPh, iPad, And #1976 |
| 11-41 | ❌ iPh, iPad, And, ПК #1923 | #1923 закрыта (PR #2041) | `b32-podozreniya` | ПК, iPh | ✅ iPh, iPad, And, ПК |
| 11-42 | ✅ iPh, And, ПК | `start_short`: языки и традиции одной строкой «Подобрали так — верно?» → «Изменить»; год, место, фото и дата подарка свёрнуты | `b32-dannye` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 11-43 | ❌ iPh, And, ПК #1977 | #1977 открыта | `b32-dannye` | iPh, And, ПК | ❌ iPh, iPad, And, ПК #1977 |
| 11-44 | ✅ iPh, And, ПК; тишину с живым ИИ не проверяли | причина отказа стоит над кнопкой записи, диктор её читает | `b32-zapis` | iPh, And | ✅ iPh, And, ПК |
| 11-45 | ❌ iPh, And, ПК #1964 | #1964 закрыта (PR #2030) — слишком длинный текст остаётся в поле, рядом причина, «Сохранить» не нажимается | `b32-zapis` | iPh, And, ПК | ✅ iPh, And, ПК |
| 11-46 | ✅ iPh, And, ПК |  | `b32-dannye` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 11-47 | ✅ iPh, And, ПК |  | `b32-dannye` | iPh, And | ✅ iPh, iPad, And, ПК |
| 11-48 | ✅ iPh, And, ПК |  | `b32-tsentr` | ПК, iPh | ✅ iPh, And, ПК |
| 11-49 | ✅ iPh, And, ПК; кроме /account/claim #1975; попутно #1906 | «Эта ссылка устарела»: кнопка «Войти почтой» и адрес поддержки | `b32-dannye`, `b32-kabinet` | iPh, And, ПК | ✅ iPh, And, ПК; кроме /account/claim #1975 |
| 11-50 | ✅ iPh, And, ПК |  | `b32-dannye` | iPh, And | ✅ iPh, iPad, And, ПК |
| 11-51 | ❌ iPh, And, ПК #1975 | #1975 открыта — «Эта ссылка устарела»: кнопка «Войти почтой» и адрес поддержки | `b32-dannye`, `b32-kabinet` | iPh, And, ПК | ❌ iPh, iPad, And, ПК #1975 |
| 11-52 | ✅ iPh, And, ПК |  | `b32-tsentr` | iPh, And, ПК | ✅ iPh, And, ПК |
| 11-53 | ✅ iPh, iPad, And, ПК; суперадмину в тексте ошибки виден путь страницы вместо ссылки |  | `b32-admin`, `b32-akkaunt`, `b32-planshet` | iPh, iPad, ПК | ✅ iPh, iPad, And, ПК |
| 11-54 | ✅ iPh, And, ПК |  | `b32-dannye` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 11-55 | ❌ iPh, And, ПК #1964 | #1964 закрыта (PR #2030) — правку сделали двое: «Сохранить мой текст» или «Оставить тот, что в книге» | `b32-zapis` | iPh, And, ПК | ✅ iPh, And, ПК |
| 11-56 | ✅ iPh, And, ПК |  | `b32-oplata` | iPh, And, ПК | ✅ iPh, And, ПК |
| 11-57 | ✅ iPh, And, ПК |  | `b32-tsentr` | iPh, And | ✅ iPh, And, ПК |
| 11-58 | ✅ iPh, And, ПК; сворачивание; звонок и блокировка — нужен настоящий телефон |  | `b32-zapis` | iPh, And | ✅ iPh, And, ПК |
| 11-59 | ✅ And, ПК; iPh: окно разрешения — нужен настоящий iPhone | причина отказа стоит над кнопкой записи, диктор её читает | `b32-zapis` | iPh, And | ✅ iPh, And, ПК |
| 11-60 | ✅ iPh, And, ПК |  | `b32-zapis` | iPh, And | ✅ iPh, And, ПК |
| 11-61 | ✅ iPh, And, ПК; попутно #1914 |  | `b32-zapis` | iPh, And, ПК | ✅ iPh, And, ПК |

### 11. Новое поведение

| № | Кто | Что сделать → чего ждём | Чем гнать | Устройства | Стало |
| --- | --- | --- | --- | --- | --- |
| 11-N01 | рассказчик | Переход по ссылке на медленной связи → через 180 мс видна полоса наверху | `b3-1-g9` | iPh, And, ПК | ✅ iPh, iPad, And, ПК |
| 11-N02 | рассказчик | Любая форма: отказ слышен диктору и виден над кнопкой, фокус не теряется | своим шагом | iPh, And, ПК | — досмотр #2093 |
| 11-N03 | рассказчик | Шрифт 150 % и `send_on_done` → «Отменить» видно без прокрутки | своим шагом | iPh, And | — досмотр #2093 |
| 11-N04 | руководитель центра | «Купить книги» на медленной связи: количество набрано, пока страница грузится → сумма посчитана, «Получить счёт» работает | `b32-tsentr` | iPh, And, ПК | ✅ iPh, And, ПК; починено, #2101 |

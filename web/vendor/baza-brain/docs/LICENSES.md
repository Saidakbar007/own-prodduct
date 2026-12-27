# Лицензии и что можно публиковать

Репозиторий NewLife, по словам его команды, публичный. Всё, что туда попадёт, увидит любой.

| Материал | Где | В публичный репозиторий | Что обязательно |
|---|---|---|---|
| Логика, программы, тексты, техника | `src` `data` `dist` | Можно, если согласен Саидакбар: это его работа, её смогут скопировать | Лицензию выбирает он. Пока её нет, права у него |
| Контуры мышц `body.json` | react-body-highlighter | Да | Текст MIT, ниже |
| Картинки движений `optional/images/ex` | RepDB | **Лучше нет.** В приложении можно, раздавать набором нельзя, а папка в публичном репозитории на это похожа | Видимая ссылка в приложении: `Exercise data by RepDB (repdb.co)` |
| Фото `optional/images/photo` | Pexels | Да, внутри приложения | Автор не обязателен. Не создавать впечатление, что люди рекламируют приложение |
| 3D-фигуры `optional/3d`: `squat` `bench` `dead` `stand` `standf` | npm ecorche-body | Да | Видимая ссылка: `Карта мышц: Z-Anatomy / BodyParts3D, CC BY-SA 4.0. Тело: MakeHuman, CC0`. Изменённые модели раздавать под той же CC BY-SA 4.0 |
| 3D-инвентарь: `gym` `home` `street` | Сделан нами | Как логику | Ничего |

RepDB также запрещает подавать картинки в генеративный ИИ: ни перерисовать их, ни сделать из них фото. Полный текст: `licenses/RepDB.md`.

Источники исследований в `sources.json` это ссылки и наш пересказ. Книг Макроберта и цитат из них в пакете нет. Не писать, что программы составил или одобрил Макроберт.

В пакете нет токенов, адресов серверов и данных людей. Клиенты в `test/golden` вымышленные.

## react-body-highlighter
MIT License

Copyright (c) 2020 GV79

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

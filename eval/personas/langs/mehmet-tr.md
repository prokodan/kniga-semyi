# Yıldız Mehmet (mehmet-tr)

Вымышленный персонаж для тестов. Все совпадения случайны.

- Родился: 1951
- Пол: `m`
- Язык рассказа: `tr` (только турецкий) · набор eval «Языки двумя путями» (ТР3: 2 персонажа tr, пилот)
- Родился в селе под Мачкой (Трабзон, Турция), строитель; в 1998 году приехал в Алматы на стройку и остался.

## Манера речи
Говорит **только по-турецки**, по-черноморски живо, с пословицами деда. Мать — «anam», бабушка по отцу — «babaannem», дед — «dedem». Годы — словами («elli birde», «yetmiş üçte», «doksan sekizden beri»).

## Ответы по вопросам (сценарий)
Формат — как у тестовых личностей (`eval/personas/saule.md`): `### <id вопроса банка>` · вопрос на языке персонажа; «Заголовок» — название
рассказа; «Ответ» — что говорит рассказчик; строки «→» — уточнение и ответ на него. Всё — на языке персонажа: eval берёт ответы как
готовые рассказы без ИИ-персонажа и собирает из них главу двумя путями (`eval/lang-paths.ts`).

### youth-01 · Hangi okula gittiniz? Okuldan neler hatırlıyorsunuz?
Заголовок: Köy okulu
Ответ: Ben bin dokuz yüz elli birde Trabzon'un Maçka ilçesinde doğdum. İlkokula köyde gittim, tek sınıflı bir okuldu. Öğretmenimiz Rıza Bey hepimizi bir odada okuturdu. Okula her sabah bir saat yürürdük, kışın karda.
- «En sevdiğiniz ders hangisiydi?» → «Hesap. Rıza Bey bana "sen mühendis olursun" derdi.»

### youth-03 · Gençliğinizde arkadaşlarınız kimlerdi? Birlikte neler yapardınız?
Заголовок: Üç arkadaş
Ответ: En yakın arkadaşlarım Kemal ile Yusuf'tu. Yazın fındık toplamaya beraber giderdik. Akşamları derenin başında oturur, kemençe çalardık. Kemal sonra Almanya'ya gitti, altmış dokuzda.
- «Hâlâ görüşüyor musunuz?» → «Yusuf'la her bayram telefonda konuşuruz. Kemal rahmetli oldu.»

### youth-04 · Ne olacağınıza ve nerede okuyacağınıza nasıl karar verdiniz?
Заголовок: Ustamın sözü
Ответ: Babam "Zanaat altın bileziktir" derdi. On altı yaşında Trabzon'da bir inşaat ustasının yanına çırak girdim. Ustam Hüseyin Usta bana duvar örmeyi öğretti. Yetmiş üçte kendi ekibimi kurdum.
- «Neden mühendis olmadınız?» → «Okumaya para yoktu. Ağabeyim askerdeydi, eve ben bakmak zorundaydım.»

### traditions-01 · Evinizde hangi yemekler pişerdi?
Заголовок: Hamsi ve kuymak
Ответ: Bizim evde en çok hamsi pişerdi, hamsili pilav da yapardık. Kahvaltıda anam kuymak yapardı, mısır unu ve tereyağıyla. Babaannem karalahana çorbası pişirirdi, kışın her gün içerdik.
- «Şimdi Almatı'da bu yemekleri yapıyor musunuz?» → «Kuymak yaparız. Hamsi burada yok, onun yerine Balkaş balığı alıyoruz.»

### traditions-03 · Aileniz hangi bayramları kutlardı?
Заголовок: Bayram sabahı
Ответ: Ramazan Bayramı'nda sabah erkenden kalkardık. Önce babamın elini öperdik, sonra dedemin. Dedem her torununa bir avuç fındık ve beş kuruş verirdi. Sonra bütün köy camiden çıkıp mezarlığa giderdi.
- «Almatı'da bayramı nasıl geçiriyorsunuz?» → «Doksan sekizden beri buradayım. Ahıskalı komşularla birlikte bayram yaparız.»

### traditions-04 · Çocukluktan hatırladığınız aile sözleri ya da deyimler var mı?
Заголовок: Dedemin sözleri
Ответ: Dedem "Komşu komşunun külüne muhtaçtır" derdi. Bir de "Damlaya damlaya göl olur" derdi, biz para biriktirelim diye. Babaannem de bize "Büyüğüne saygı, küçüğüne sevgi" diye öğretti.
- «Torunlarınıza hangi sözü söylersiniz?» → «Damlaya damlaya göl olur. Bir de büyüğünüze saygı gösterin.»

## Факты по главам (eval «Языки двумя путями»)
Эталон «0 потерь»: каждая запись (имя, место, год, число — как сказано) должна стоять в собранной главе. Сверка без ИИ, подстрокой;
у склоняемых слов — основа. ИИ эти строки не видит.

- youth (Юность): elli bir | Trabzon | Maçka | Rıza | bir saat | Kemal | Yusuf | fındık | kemençe | Almanya | altmış dokuz | On altı | Hüseyin | Yetmiş üç
- traditions (Традиции): hamsi | kuymak | mısır unu | karalahana | Balkaş | Ramazan Bayram | fındık | beş kuruş | Doksan sekiz | Ahıskalı | külüne muhtaç | Damlaya damlaya | saygı

# Kaya Ayşe (ayse-tr)

Вымышленный персонаж для тестов. Все совпадения случайны.

- Родилась: 1939
- Пол: `f`
- Язык рассказа: `tr` (только турецкий, ахыскинский говор) · набор eval «Языки двумя путями» (ТР3: 2 персонажа tr, пилот)
- Родилась в горном селе под Ахалцихе (Ахыска), в 1944 году семью выслали в Казахстан; выросла под Талдыкорганом, живёт в Алматы.

## Манера речи
Говорит **только по-турецки**, мягко, с поговорками. Мать — «anam», отец — «babam», старший брат — «ağabeyim», старшая сестра — «ablam». Год рождения и годы войны — словами («otuz dokuzda», «kırk birinde», «kırk dörtte»).

## Ответы по вопросам (сценарий)
Формат — как у тестовых личностей (`eval/personas/saule.md`): `### <id вопроса банка>` · вопрос на языке персонажа; «Заголовок» — название
рассказа; «Ответ» — что говорит рассказчик; строки «→» — уточнение и ответ на него. Всё — на языке персонажа: eval берёт ответы как
готовые рассказы без ИИ-персонажа и собирает из них главу двумя путями (`eval/lang-paths.ts`).

### roots-01 · Nerede doğdunuz? Aileniz o zaman nerede yaşıyordu?
Заголовок: Dağ köyü
Ответ: Ben bin dokuz yüz otuz dokuzda Ahıska'da, Adigön tarafında küçük bir dağ köyünde doğdum. Köyümüzün adı Ude idi. Evimiz derenin kenarındaydı, arkasında elma bahçesi vardı. Babam çobandı, anam evde kilim dokurdu.
- «Kaç kardeştiniz?» → «Beş çocuktuk. Ben en küçüğüydüm. Ağabeyim Hasan, sonra ablam Fatma.»

### roots-02 · Annenizden bahseder misiniz? Nasıl biriydi?
Заголовок: Anamın kilimleri
Ответ: Anam sessiz bir kadındı ama elleri altındı. Kilim dokurdu, bütün köy gelip bakardı. Güneş doğmadan kalkar, ineği sağardı. Biz ağlayınca "Gözyaşıyla tarla sulanmaz" derdi. Adı Zehra idi.
- «Size ne öğretti?» → «Kilim dokumayı ve yufka açmayı. Hâlâ bayramda onun gibi yufka açarım.»

### roots-03 · Babanız nasıl biriydi? Onunla ilgili neler hatırlıyorsunuz?
Заголовок: Çoban babam
Ответ: Babam köyün çobanıydı, sürüyü yaylaya o çıkarırdı. Kırk birinde onu cepheye aldılar. Onu pek hatırlamıyorum, sadece beni omzunda taşıdığını hatırlıyorum. Kırk üçte kara haber geldi. Adı Osman Kaya idi.
- «Nerede şehit oldu?» → «Kırım'da. Mezarını hiç bulamadık.»

### childhood-01 · Büyüdüğünüz ev nasıldı?
Заголовок: Kerpiç ev
Ответ: Kırk dörtte bizi trene bindirip Kazakistan'a sürdüler. Taldıkorgan yakınında bir köye düştük. İlk kışı bir Kazak ailesinin ahırında geçirdik. Sonra anamla ağabeyim kerpiçten iki odalı bir ev yaptılar.
- «Evin yanında ne vardı?» → «Bir kavak ağacı ve bir ark. Anam arkın suyuyla bostan sulardı.»

### childhood-02 · Çocukken ne oynamayı severdiniz?
Заголовок: Mısır koçanından bebek
Ответ: Saklambaç ve aşık oynardık. Ablam Fatma bana mısır koçanından bir bebek yaptı. Yazın bütün gün arkın başındaydık, kışın tepeden bir tahta parçasıyla kayardık.
- «Kiminle arkadaştınız?» → «Komşunun kızı Gülnar'la. Onunla Kazakça öğrendim.»

### childhood-04 · Çocukluğunuzdan özellikle hatırladığınız bir olay var mı?
Заголовок: Üç somun ekmek
Ответ: Sekiz yaşındaydım, kırk yedi yılıydı, açlık vardı. Kazak komşumuz Nurlan dede kapımıza üç somun ekmek bıraktı. Anam ekmeği görünce oturup ağladı. Ben o zaman neden ağladığını anlamadım.
- «O yılı nasıl atlattınız?» → «Ekmekle ve pancarla. Ağabeyim Hasan kolhozda çalıştı, biz öyle ayakta kaldık.»

## Факты по главам (eval «Языки двумя путями»)
Эталон «0 потерь»: каждая запись (имя, место, год, число — как сказано) должна стоять в собранной главе. Сверка без ИИ, подстрокой;
у склоняемых слов — основа («Kızılorda», «Hasan»). ИИ эти строки не видит.

- roots (Корни): otuz dokuz | Ahıska | Ude | elma bahçe | çoban | Beş çocuk | Hasan | Fatma | Zehra | kilim | Kırk birinde | Kırk üçte | Osman Kaya | Kırım
- childhood (Детство): Kırk dörtte | Kazakistan | Taldıkorgan | kerpiç | kavak | Fatma | koçan | Gülnar | Sekiz yaşında | kırk yedi | üç somun | Nurlan | Hasan | kolhoz

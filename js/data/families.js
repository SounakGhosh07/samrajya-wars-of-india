/* Family trees of the ruling houses. Real people only, written from memory and not checked against sources: treat uncertain years (c) as rough.
   Each line: dots for the generation, * for a woman, then  name | born:died | husbands or wives (name@court when from another court)
   Years BC are negative. Left empty when not known. f: the courts the house rules, from..to: the years it holds them. */
(function () {
  'use strict';
  const S = window.SAM;
  S.HOUSES = [
    { n: 'Maurya', f: 'maurya', from: -322, to: -185, t: `
Chandragupta Maurya|c-345:c-297|
.Bindusara|c-320:-273|
..Ashoka|c-304:-232|Devi; Asandhimitra; Karuvaki; Tishyaraksha
...Mahendra|c-285:c-205|
...*Sanghamitra|c-282:c-203|
...*Charumati||
...Kunala|c-263:|
....Dasharatha|:c-224|
....Samprati|:c-215|
...Tivala||` },
    { n: 'Satavahana', f: 'satavahana', from: -230, to: 230, t: `
Simuka||
.Satakarni I||Naganika
*Gautami Balashri||
.Gautamiputra Satakarni|:c110|
..Vasishthiputra Pulumavi|:c138|
..Vasishthiputra Satakarni|:c165|daughter of Rudradaman@saka` },
    { n: 'Gupta', f: 'gupta', from: 240, to: 560, t: `
Gupta||
.Ghatotkacha||
..Chandragupta I|:c335|Kumaradevi@licchavi
...Samudragupta|:c375|Dattadevi
....Chandragupta II|:c415|Kuberanaga@naga; Dhruvadevi
.....*Prabhavatigupta|c365:c443|Rudrasena II@vakataka
.....Kumaragupta I|:455|Anantadevi
......Purugupta||
......Skandagupta|:c467|` },
    { n: 'Vakataka', f: 'vakataka vatsa', from: 250, to: 510, t: `
Vindhyashakti|:c270|
.Pravarasena I|:c330|
..Gautamiputra||daughter of Bhavanaga@naga
...Rudrasena I|:c355|
....Prithivishena I|:c380|
.....Rudrasena II|:c385|Prabhavatigupta@gupta
......Divakarasena||
......Pravarasena II|:c440|
.......Narendrasena|:c460|Ajitabhattarika
..Sarvasena||
...Vindhyasena||
....Pravarasena of Vatsagulma||` },
    { n: 'Pushyabhuti', f: 'harsha', from: 500, to: 648, t: `
Adityavardhana||Mahasenagupta Devi@latergupta
.Prabhakaravardhana|:605|Yashomati
..Rajyavardhana|c586:606|
..Harsha|590:647|
..*Rajyashri|c592:|Grahavarman@maukhari` },
    { n: 'Maukhari', f: 'maukhari', from: 500, to: 606, t: `
Ishanavarman||Lakshmivati
.Sharvavarman||
..Avantivarman||
...Grahavarman|:606|Rajyashri@harsha` },
    { n: 'Chalukya of Vatapi', f: 'chalukya', from: 540, to: 757, t: `
Pulakeshin I|:566|Durlabhadevi
.Kirtivarman I|:597|
..Pulakeshin II|:642|
...Vikramaditya I|:680|Gangamahadevi
....Vinayaditya|:696|
.....Vijayaditya|:733|
......Vikramaditya II|:744|Lokamahadevi; Trailokyamahadevi
.......Kirtivarman II|:c757|
..Kubja Vishnuvardhana|:641|Ayyana Mahadevi
.Mangalesha|:609|` },
    { n: 'Chalukya of Kalyani', f: 'chalukya', from: 973, to: 1189, t: `
Tailapa II|:997|Jakavve@rashtrakuta
.Satyashraya|:1008|
.Dashavarman||
..Jayasimha II|:1042|
...Someshvara I|:1068|
....Someshvara II|:1076|
....Vikramaditya VI|:1126|Chandralekha@shilahara; daughter of Virarajendra@chola
.....Someshvara III|:1138|
......Jagadekamalla II|:c1151|
......Tailapa III|:c1163|
...*Akkadevi||` },
    { n: 'Pallava', f: 'pallava', from: 550, to: 897, t: `
Simhavishnu|:c590|
.Mahendravarman I|:c630|
..Narasimhavarman I|:c668|
...Mahendravarman II|:c670|
....Parameshvaravarman I|:c695|
.....Narasimhavarman II|:c728|Rangapataka
Nandivarman II Pallavamalla|c718:c796|Reva@rashtrakuta
.Dantivarman|:c846|Aggalanimmati@kadamba
..Nandivarman III|:c869|Shankha@rashtrakuta
...Nrpatungavarman||` },
    { n: 'Rashtrakuta', f: 'rashtrakuta', from: 735, to: 982, t: `
Dantidurga|:756|
Krishna I|:774|
.Govinda II|:780|
.Dhruva|:793|Shilabhattarika
..Govinda III|:814|Gamundabbe
...Amoghavarsha|800:878|
....Krishna II|:914|a Kalachuri princess@kalachuri
.....Jagattunga||Lakshmi@kalachuri
......Indra III|:929|Vijamba@kalachuri
......Amoghavarsha III|:939|Kundakadevi@kalachuri
.......Krishna III|:967|
.......*Revakanimmadi||Butuga II@wganga
....*Chandrobalabbe||Butuga I@wganga` },
    { n: 'Pala', f: 'bengal pala', from: 750, to: 1162, t: `
Gopala|:c770|Deddadevi
.Dharmapala|:c810|Rannadevi@rashtrakuta
..Devapala|:c850|
...Mahendrapala||
...Shurapala||
.Vakpala||
..Jayapala||
...Vigrahapala I||Lajjadevi@kalachuri
....Narayanapala|:c908|
.....Rajyapala|:c940|Bhagyadevi@rashtrakuta
......Gopala II||
.......Vigrahapala II||
........Mahipala I|:c1038|
.........Nayapala|:c1055|
..........Vigrahapala III|:c1070|Yauvanashri@kalachuri
...........Mahipala II||
...........Ramapala|:c1130|Madanadevi
............Kumarapala||
............Madanapala|:c1162|` },
    { n: 'Sena', f: 'bengal sena', from: 1070, to: 1230, t: `
Samantasena||
.Hemantasena||Yashodevi
..Vijayasena|:c1158|Vilasadevi
...Ballalasena|:c1179|Ramadevi@chalukya
....Lakshmana Sena|c1118:c1206|Tandradevi
.....Vishvarupa Sena||
.....Keshava Sena||` },
    { n: 'Chola', f: 'chola', from: 848, to: 1279, t: `
Vijayalaya|:c871|
.Aditya I|:907|
..Parantaka|:955|Kokkilanadigal@chera
...Gandaraditya|:957|Sembiyan Mahadevi
....Uttama|:985|
...Arinjaya|:957|
....Parantaka II|:c973|Vanavan Mahadevi
.....Aditya Karikala|:c969|
.....*Kundavai|c945:|Vallavaraiyan Vandiyadevan
.....Rajaraja I|947:1014|Lokamahadevi; Cholamahadevi
......Rajendra I|c971:1044|Tribhuvana Mahadevi; Viramadevi
.......Rajadhiraja I|:1054|
.......Rajendra II|:1063|
.......Virarajendra|:1070|
.......*Ammangadevi||Rajaraja Narendra@vengi
........Kulottunga I|c1025:1122|Madhurantaki
.........Vikrama Chola|:1135|
..........Kulottunga II|:1150|
...........Rajaraja II|:1173|
......*Kundavai the younger||Vimaladitya@vengi` },
    { n: 'Eastern Chalukya', f: 'vengi', from: 624, to: 1075, t: `
Vimaladitya|:1018|Kundavai the younger@chola
.Rajaraja Narendra|:1061|Ammangadevi@chola
..Kulottunga I|c1025:1122|
.Vijayaditya VII||` },
    { n: 'Hoysala', f: 'hoysala', from: 1026, to: 1343, t: `
Vinayaditya|:c1098|
.Ereyanga|:1102|Echaladevi
..Ballala I|:1108|
..Vishnuvardhana|:1152|Shantaladevi; Lakshmidevi
...Narasimha I|:1173|
....Veera Ballala II|:1220|Umadevi; Padmaladevi
.....Narasimha II|:1235|
......Vira Someshvara|:1263|
.......Narasimha III|:1292|
........Ballala III|:1343|
.....*Someshvari||Rajaraja III@chola` },
    { n: 'Kakatiya', f: 'kakatiya', from: 1000, to: 1323, t: `
Beta II|:c1108|
.Prola II|:c1157|Muppamba
..Rudradeva|:1195|
..Mahadeva|:1199|Bayyamba
...Ganapatideva|:1262|
....*Rudrama Devi|:1289|Virabhadra@vengi
.....*Mummadamma||Mahadeva
......Prataparudra|:1323|
....*Ganapamba||Beta of Kota` },
    { n: 'Yadava', f: 'yadava', from: 860, to: 1317, t: `
Bhillama V|:1191|
.Jaitugi|:c1210|
..Simhana|:1246|
...Jaitugi II||
....Krishna|:1261|
.....Ramachandra|:1311|
......Shankaradeva|:1312|
......*Jhatyapali||Alauddin Khalji@delhi
....Mahadeva|:1270|` },
    { n: 'Chahamana', f: 'chauhan', from: 1100, to: 1301, t: `
Ajayaraja II||Somalladevi
.Arnoraja|:c1150|Kanchanadevi@chaulukya; Sudhava
..Jagaddeva||
..Vigraharaja IV|:1164|
...Aparagangeya||
..Someshvara|:1178|Karpuradevi@kalachuri
...Prithviraja III|c1166:1192|
....Govindaraja||
...Hariraja|:1194|
Jaitrasimha of Ranthambore|:1283|Hira Devi
.Hammiradeva|:1301|` },
    { n: 'Chaulukya', f: 'chaulukya', from: 940, to: 1244, t: `
Mularaja|:996|Madhavi
.Chamundaraja|:1008|
..Durlabharaja|:1022|
..Nagaraja||
...Bhima I|:1064|Udayamati
....Karna|:1092|Mayanalladevi@kadamba
.....Jayasimha Siddharaja|:1142|
......*Kanchanadevi||Arnoraja@chauhan` },
    { n: 'Ghaznavid', f: 'ghazni', from: 977, to: 1186, t: `
Sabuktigin|c942:997|a daughter of Alptigin
.Mahmud of Ghazni|971:1030|
..Muhammad|998:1041|
..Masud I|998:1040|
...Mawdud|:1048|
...Ibrahim of Ghazni|1033:1099|
....Masud III|1061:1115|Jauhar Khatun
.....Bahram Shah|1084:1157|
......Khusrau Shah|:1160|
.......Khusrau Malik|:1191|
.Ismail|:998|
.Nasr|:1021|
.*Hurra-yi Khuttali|||` },
    { n: 'Ghurid', f: 'ghurid', from: 1146, to: 1215, t: `
Izz al-Din Husayn|:1146|
.Sayf al-Din Suri|:1149|
.Baha al-Din Sam I|:1149|
..Ghiyath al-Din Muhammad|1140:1203|Taj al-Harir Jawhar Malik
...Ghiyath al-Din Mahmud|:1212|
..Muhammad of Ghor|1149:1206|
.Alauddin Husayn|:1161|
..Sayf al-Din Muhammad|:1163|` },
    { n: 'House of Iltutmish', f: 'delhi', from: 1206, to: 1290, t: `
Qutbuddin Aibak|c1150:1210|
.*a daughter of Aibak||Iltutmish
Iltutmish|:1236|Turkan Khatun; Shah Turkan
.Nasiruddin Mahmud|:1229|
.*Raziya|c1205:1240|Altunia
.Ruknuddin Firuz|:1236|
.Muizuddin Bahram|:1242|
.Nasiruddin Mahmud Shah|c1229:1266|a daughter of Balban` },
    { n: 'Khalji', f: 'delhi', from: 1290, to: 1320, t: `
Jalaluddin Khalji|c1220:1296|Malika-i-Jahan
.Arkali Khan||
.*a daughter of Jalaluddin||Alauddin Khalji
Alauddin Khalji|c1266:1316|Mahru; Kamala Devi@chaulukya; Jhatyapali@yadava
.Khizr Khan|:c1318|Deval Devi@chaulukya
.Qutbuddin Mubarak|c1299:1320|
.Shihabuddin Umar|c1310:1316|` },
    { n: 'Tughluq', f: 'delhi', from: 1320, to: 1413, t: `
Ghiyasuddin Tughluq|:1325|Makhduma-i-Jahan
.Muhammad bin Tughluq|c1290:1351|
.*Khudavandzada||
Firuz Shah Tughlaq|1309:1388|
.Fath Khan|:1376|
..Ghiyasuddin Tughluq II|:1389|
.Nasiruddin Muhammad|:1394|
..Nasiruddin Mahmud Tughluq|:1413|` },
    { n: 'Lodi', f: 'delhi lodi', from: 1443, to: 1526, t: `
Bahlul Lodi|:1489|Shams Khatun; Bibi Ambha
.Sikandar Lodi|1458:1517|
..Ibrahim Lodi|1480:1526|
..Jalal Khan|:1518|
..Mahmud Lodi|:1542|
.Barbak Shah||
.Alam Khan Lodi||` },
    { n: 'Ilyas Shahi', f: 'bengal', from: 1342, to: 1487, t: `
Shamsuddin Ilyas Shah|:1358|Phulmati Begum
.Sikandar Shah|:1390|
..Ghiyasuddin Azam Shah|:1411|
...Saifuddin Hamza Shah|:1412|
Nasiruddin Mahmud Shah|:1459|
.Rukunuddin Barbak Shah|:1474|
..Shamsuddin Yusuf Shah|:1481|
.Jalaluddin Fateh Shah|:1487|` },
    { n: 'Husayn Shahi', f: 'bengal', from: 1493, to: 1538, t: `
Alauddin Husayn Shah|:1519|
.Prince Danyal||a daughter of Sikandar Lodi@delhi
.Nusrat Shah|:1532|a daughter of Ibrahim Lodi@delhi
..Alauddin Firuz Shah|:1533|
.Ghiyasuddin Mahmud Shah|:1538|` },
    { n: 'Nawabs of Bengal', f: 'bengal', from: 1704, to: 1740, t: `
Murshid Quli Khan|c1660:1727|Nasiri Banu Begum
.*Zinat-un-Nisa Begum||Shuja ud-Din
..Sarfaraz Khan|c1700:1740|` },
    { n: 'House of Alivardi', f: 'bengal', from: 1740, to: 1757, t: `
Alivardi Khan|c1671:1756|Sharfunnisa
.*Ghaseti Begum|:1760|Nawazish Muhammad Khan
.*Maimuna Begum||Sayyid Ahmad Khan
..Shaukat Jang|:1756|
.*Amina Begum|:1760|Zainuddin Ahmad Khan
..Siraj ud-Daulah|1733:1757|Lutfunnisa Begum
..Ikram ud-Daulah||
..Mirza Mahdi||` },
    { n: 'House of Mir Jafar', f: 'bengal', from: 1757, to: 1793, t: `
Mir Jafar|c1691:1765|Shah Khanum; Munni Begum; Babbu Begum
.Miran|:1760|
.*Fatima Begum||Mir Qasim
.Najmuddin Ali Khan|1750:1766|
.Ashraf Ali Khan|:1770|` },
    { n: 'Sangama', f: 'vijaya', from: 1336, to: 1485, t: `
Sangama||
.Harihara|:1356|
.Bukka Raya|:1377|
..Harihara II|:1404|
...Deva Raya I|:1422|
....*a daughter of Deva Raya||Firuz Shah Bahmani@bahmani
....Vira Vijaya|:1424|
.....Deva Raya II|:1446|
......Mallikarjuna|:1465|
..Kumara Kampana|:c1374|Gangadevi` },
    { n: 'Tuluva', f: 'vijaya', from: 1491, to: 1565, t: `
Narasa Nayaka|:1503|Tippamba; Nagalamba; Obamba
.Vira Narasimha|:1509|
.Krishnadevaraya|1471:1529|Tirumala Devi; Chinna Devi; Jaganmohini@gajapati
..*Tirumalamba||Rama Raya
.Achyuta Raya|:1542|Varadambika
..Venkata I|:1542|
.Ranga||
..Sadashiva Raya||` },
    { n: 'Aravidu', f: 'vijaya', from: 1542, to: 1678, t: `
Rama Raya|c1484:1565|Tirumalamba
Tirumala Deva Raya|:1578|Vengalamba
.Sriranga I|:1586|
.Venkata II|:1614|
Venkatapati|:1642|
Sriranga III|:1678|` },
    { n: 'Bahmani', f: 'bahmani', from: 1347, to: 1527, t: `
Alauddin Bahman Shah|:1358|
.Muhammad Shah I|:1375|
..Mujahid Shah|:1378|
.Dawud||
..Firuz Shah Bahmani|:1422|a daughter of Deva Raya@vijaya
..Ahmad Shah Wali|:1436|
...Alauddin Ahmad II|:1458|
....Humayun Shah|:1461|Makhduma-i-Jahan Nargis Begum
.....Nizam Shah|c1453:1463|
.....Muhammad Shah III|c1454:1482|` },
    { n: 'Adil Shahi', f: 'bijapur', from: 1489, to: 1686, t: `
Yusuf Adil Shah|1450:1510|Punji Khatun
.Ismail Adil Shah|1498:1534|
..Ibrahim Adil Shah|:1558|
...Ali Adil Shah I|:1580|Chand Bibi@ahmadnagar
...Tahmasp||
....Ibrahim Adil Shah II|1570:1627|Chand Sultan@golconda
.....Muhammad Adil Shah|:1656|
......Ali Adil Shah II|1638:1672|
.......Sikandar Adil Shah|1668:1700|
.*Mariam||Burhan Nizam Shah@ahmadnagar` },
    { n: 'Nizam Shahi', f: 'ahmadnagar', from: 1490, to: 1636, t: `
Malik Ahmad|:1510|
.Burhan Nizam Shah|:1553|Amina; Mariam@bijapur
..Hussain Nizam Shah|:1565|Khunza Humayun
...Murtaza Nizam Shah|:1588|
...Burhan Nizam Shah II|:1595|
...*Chand Bibi|1550:1599|Ali Adil Shah I@bijapur
...*Jamal Bibi||Ibrahim Qutb Shah@golconda` },
    { n: 'Qutb Shahi', f: 'golconda', from: 1496, to: 1687, t: `
Sultan Quli|c1470:1543|
.Jamshid|:1550|
.Ibrahim Qutb Shah|1518:1580|
..Muhammad Quli Qutb Shah|1565:1612|
...*Hayat Bakshi Begum|:1667|Muhammad Qutb Shah
....Abdullah Qutb Shah|1614:1672|
.....*a daughter of Abdullah||Abul Hasan Tana Shah
..*Chand Sultan||Ibrahim Adil Shah II@bijapur` },
    { n: 'Gajapati', f: 'gajapati', from: 1434, to: 1541, t: `
Kapilendra|:1467|Parvati Devi
.Hamvira||
.Purushottama|:1497|Padmavati; Rupambika
..Prataparudra Deva|:1540|
...Virabhadra|:c1515|
...*Jaganmohini||Krishnadevaraya@vijaya` },
    { n: 'Sisodia', f: 'mewar', from: 1326, to: 1948, t: `
Rana Hammir|:1364|
.Rana Kshetra|:1382|
..Rana Lakha|:1421|Hansa Bai@marwar
...Chunda||
...Rana Mokal|:1433|
....Rana Kumbha|:1468|
.....Udai Singh I|:1473|
.....Rana Raimal|:1509|
......Prithviraj||Tarabai
......Rana Sanga|1482:1528|Rani Karnavati@kota
.......Bhojraj|:1521|Mirabai@marwar
.......Ratan Singh II|:1531|
.......Vikramaditya|1517:1536|
.......Udai Singh II|1522:1572|Jaivanta Bai@jalor
........Maharana Pratap|1540:1597|Ajabde Punwar
.........Amar Singh I|1559:1620|
..........Karan Singh II|1584:1628|
...........Jagat Singh I|1607:1652|
............Raj Singh I|1629:1680|Charumati
.............Jai Singh|1653:1698|
..............Amar Singh II|1672:1710|
...............*Chandra Kunwari||Sawai Jai Singh@amber
...............Sangram Singh II|1690:1734|
................Jagat Singh II|1709:1751|
........Jagmal||
........Shakti Singh||` },
    { n: 'Rathore of Marwar', f: 'marwar', from: 1383, to: 1843, t: `
Rao Chunda|:1423|
.Rao Ranmal|:1438|
..Rao Jodha|1416:1489|
...Rao Satal|:1492|
...Rao Suja|:1515|
....Bagha||
.....Rao Ganga|1484:1532|
......Maldeo Rathore|1511:1562|Umade Bhattiyani@jaisalmer
.......Chandrasen|1541:1581|
.......Udai Singh|1538:1595|
........Sur Singh|1571:1619|
.........Gaj Singh|1595:1638|
..........Amar Singh|1613:1644|
..........Jaswant Singh|1629:1678|Jaswant De Hada@kota
...........Ajit Singh|1679:1724|
............Abhai Singh|1702:1749|
............Bakht Singh|1706:1752|
.............Vijay Singh|1729:1793|
............*Indira Kanwar|c1696:1763|Farrukhsiyar@mughal
........*Jagat Gosain|1573:1619|Jahangir@mughal
...Rao Bika|1438:1504|
...Dudo||
....Ratan Singh of Merta|:1527|
.....*Mirabai|c1498:c1547|Bhojraj@mewar
.*Hansa Bai||Rana Lakha@mewar` },
    { n: 'Kachhwaha', f: 'amber', from: 1503, to: 1880, t: `
Prithviraj Kachhwaha|:1527|Apurva Devi@bikaner
.Bharmal|c1498:1574|
..*Mariam-uz-Zamani|c1542:1623|Akbar@mughal
..Bhagwant Das|1527:1589|
...Man Singh|1550:1614|
....Jagat Singh|1568:1599|
...*Man Bai|1570:1605|Jahangir@mughal
Mirza Raja Jai Singh|1611:1667|
.Ram Singh|1640:1688|
..Kishan Singh|:1682|
...Bishan Singh|1672:1699|
....Sawai Jai Singh|1688:1743|Chandra Kunwari@mewar
.....Ishwari Singh|1721:1750|
.....Madho Singh|1728:1768|` },
    { n: 'Hada', f: 'kota', from: 1554, to: 1720, t: `
Rao Surjan Hada|:1585|
.Rao Bhoj|:1607|
..Rao Ratan||
...Gopinath||
....Rao Chattarsal Hada|:1658|
.....Rao Bhao Singh|:1681|` },
    { n: 'Bundela', f: 'bundela', from: 1501, to: 1760, t: `
Rudra Pratap|:1531|
.Bharti Chand|:1554|
.Madhukar Shah|:1592|Ganesh Kunwari
..Vir Singh Deo|:1627|
...Jhujhar Singh|:1635|
.Udayajit||
Champat Rai|:1661|Lal Kunwar
.Chhatrasal|1649:1731|Dev Kunwari
..Hirde Sah|:1739|
..Jagat Raj|:1758|
..*Mastani|1699:1740|Baji Rao I@maratha` },
    { n: 'Sur', f: 'sur sikandar', from: 1530, to: 1557, t: `
Hasan Khan Sur|:c1526|
.Sher Shah Suri|c1486:1545|Lad Malika
..Adil Khan||
..Islam Shah|1507:1554|Bibi Bai
...Firuz Shah Suri|c1542:1554|
.Nizam Khan||
..Adil Shah Sur|:1557|` },
    { n: 'Timurid of Hindustan', f: 'mughal prince1 prince2 kabulm', from: 1504, to: 1857, t: `
Babur|1483:1530|Maham Begum; Gulrukh Begum; Dildar Begum
.Humayun|1508:1556|Hamida Banu Begum; Bega Begum
..Akbar|1542:1605|Ruqaiya Sultan Begum; Salima Sultan Begum; Mariam-uz-Zamani@amber
...Jahangir|1569:1627|Man Bai@amber; Jagat Gosain@marwar; Nur Jahan
....Khusrau|1587:1622|
....Parviz|1589:1626|
....Shah Jahan|1592:1666|Mumtaz Mahal; Kandahari Mahal@persia
.....*Jahanara Begum|1614:1681|
.....Dara Shukoh|1615:1659|Nadira Banu Begum
......Sulaiman Shikoh|1635:1662|
......Sipihr Shikoh|1644:1708|
.....Shah Shuja|1616:1661|
.....*Roshanara Begum|1617:1671|
.....Aurangzeb|1618:1707|Dilras Banu Begum@persia; Nawab Bai; Aurangabadi Mahal
......*Zeb-un-Nissa|1638:1702|
......Muhammad Sultan|1639:1676|
......*Zinat-un-Nissa|1643:1721|
......Bahadur Shah I|1643:1712|
.......Jahandar Shah|1661:1713|Lal Kunwar
........Alamgir II|1699:1759|
.........Shah Alam II|1728:1806|
..........Akbar II|1760:1837|
...........Bahadur Shah Zafar|1775:1862|Zinat Mahal
............Mirza Mughal|1817:1857|
.......Azim-ush-Shan|1664:1712|
........Farrukhsiyar|1685:1719|Indira Kanwar@marwar
.......Jahan Shah|1673:1712|
........Muhammad Shah|1702:1748|Badshah Begum; Qudsia Begum
.........Ahmad Shah Bahadur|1725:1775|
......Prince Azam|1653:1707|Jahanzeb Banu Begum; Rahmat Banu@ahom
......Prince Akbar|1657:1706|
......Kam Bakhsh|1667:1709|
.....Murad Bakhsh|1624:1661|
...Murad|1570:1599|
...Daniyal|1572:1605|
..Mirza Muhammad Hakim|1553:1585|
.Kamran Mirza|1509:1557|
.Askari|1516:1557|
.Hindal|1519:1551|
.*Gulbadan Begum|1523:1603|Khizr Khwaja Khan` },
    { n: 'Safavid', f: 'persia', from: 1501, to: 1736, t: `
Shah Ismail|1487:1524|Tajlu Khanum
.Shah Tahmasp|1514:1576|Sultanum Begum
..Ismail II|1537:1577|
..Muhammad Khodabanda|1532:1595|Khayr al-Nisa Begum
...Shah Abbas I|1571:1629|
....Mohammad Baqer Mirza|1587:1615|
.....Shah Safi|1611:1642|Anna Khanum
......Shah Abbas II|1632:1666|Nakihat Khanum
.......Shah Suleiman|1648:1694|
........Sultan Husayn|1668:1726|
.........Tahmasp II|1704:1740|
..*Pari Khan Khanum|1548:1578|
.*Mahinbanu Sultanum|1519:1562|
.Sam Mirza|1517:1566|` },
    { n: 'Bhonsle', f: 'maratha', from: 1640, to: 1719, t: `
Shahaji|1594:1664|Jijabai; Tukabai
.Shivaji|1630:1680|Saibai; Soyarabai; Putalabai
..*Sakhubai||Mahadji Nimbalkar
..Sambhaji|1657:1689|Yesubai
...Shahu|1682:1749|Sakvarbai; Sagunabai
..Rajaram|1670:1700|Jankibai; Tarabai; Rajasbai
...Shivaji II|1696:1726|
...Sambhaji II|1698:1760|
.Ekoji Bhonsle|1629:1684|Dipabai` },
    { n: 'Bhat, the Peshwas', f: 'maratha nana', from: 1713, to: 1859, t: `
Balaji Vishwanath|1662:1720|Radhabai
.Baji Rao I|1700:1740|Kashibai; Mastani@bundela
..Balaji Baji Rao|1720:1761|Gopikabai
...Vishwasrao|1742:1761|
...Madhavrao I|1745:1772|Ramabai
...Narayanrao|1755:1773|Gangabai
....Madhavrao II|1774:1795|
..Raghunathrao|1734:1783|Anandibai
...Baji Rao II|1775:1851|
....Nana Sahib, adopted|1824:1859|
..Shamsher Bahadur|1734:1761|
.Chimaji Appa|1707:1740|
..Sadashivrao Bhau|1730:1761|Parvatibai
.*Bhiubai||
.*Anubai||Venkatrao Ghorpade` },
    { n: 'Bhonsle of Kolhapur', f: 'kolhapur', from: 1700, to: 1900, t: `
Rajaram|1670:1700|Tarabai; Rajasbai
.Shivaji II|1696:1726|
.Sambhaji II|1698:1760|Jijabai the younger
..Shivaji III, adopted|1756:1813|` },
    { n: 'Bhonsle of Thanjavur', f: 'thanjavur', from: 1674, to: 1855, t: `
Ekoji Bhonsle|1629:1684|Dipabai
.Shahuji I|1672:1712|
.Serfoji I|1675:1728|
.Tukkoji|1677:1736|
..Ekoji II|1696:1737|Sujanabai
..Pratap Singh|:1763|
...Tuljaji|1738:1787|
....Serfoji II, adopted|1777:1832|` },
    { n: 'Bhonsle of Nagpur', f: 'bhonsle', from: 1730, to: 1853, t: `
Raghoji Bhonsle|1695:1755|
.Janoji Bhonsle|:1772|Darya Bai
.Mudhoji Bhonsle|:1788|Chimabai
..Raghoji Bhonsle II|:1816|
...Parsoji|1778:1817|
.Sabaji|:1775|
.Bimbaji|:1787|Anandibai` },
    { n: 'Scindia', f: 'scindia', from: 1731, to: 1900, t: `
Ranoji Scindia|:1745|Nimbabai; Chimabai
.Jayappaji|:1755|
..Jankoji|1745:1761|
.Dattaji|:1760|Bhagirathibai
.Mahadji Scindia|1730:1794|
.Tukoji|:1761|
..Anand Rao||
...Daulat Rao Scindia, adopted|1779:1827|Baiza Bai
....*Chimnabai||` },
    { n: 'Holkar', f: 'holkar', from: 1731, to: 1843, t: `
Malhar Rao Holkar|1693:1766|Gautama Bai
.Khanderao|1723:1754|Ahilyabai Holkar
..Male Rao|1745:1767|
..*Muktabai|1748:1791|Yashwantrao Phanse
Tukoji Rao Holkar|1723:1797|
.Kashi Rao|:1808|
.Malhar Rao II|:1797|
.Yashwantrao Holkar|1776:1811|Tulsi Bai; Krishna Bai
..*Bhima Bai|1795:1858|
..Malhar Rao III|1806:1833|` },
    { n: 'Gaekwad', f: 'gaekwad', from: 1721, to: 1870, t: `
Pilaji Gaekwad|:1732|
.Damaji Gaekwad|:1768|
..Sayaji Rao I||
..Govind Rao|:1800|Gahinabai
...Anand Rao Gaekwad|:1819|
...Sayaji Rao II|1800:1847|
....Khande Rao|1828:1870|Jamnabai
..Fateh Singh Gaekwad|:1789|` },
    { n: 'Asaf Jahi', f: 'nizam', from: 1724, to: 1869, t: `
Asaf Jah|1671:1748|Umda Begum
.Ghaziuddin Khan|1709:1752|
..Imad ul-Mulk|1736:1800|
.Nasir Jang|1712:1750|
.Salabat Jang|1718:1763|
.Nizam Ali Khan|1734:1803|Bakshi Begum
..Ali Jah|:1795|
..Sikandar Jah|1768:1829|
...Nasir ud-Daula|1794:1857|
.*Khair-un-Nisa Begum||Mutawassil Khan
..Muzaffar Jang|:1751|` },
    { n: 'Nawabs of Awadh', f: 'awadh', from: 1722, to: 1858, t: `
Saadat Khan|c1680:1739|
.*Sadr-un-Nisa||Safdar Jang
..Shuja ud-Daulah|1732:1775|Bahu Begum
...Asaf ud-Daula|1748:1797|Shams-un-Nisa Begum
...Saadat Ali Khan|1752:1814|
....Ghazi ud-Din Haidar|1769:1827|Badshah Begum
.....Nasir ud-Din Haidar|1803:1837|
....Muhammad Ali Shah|1777:1842|
.....Amjad Ali Shah|1801:1847|
......Wajid Ali Shah|1822:1887|Khas Mahal; Begum Hazrat Mahal
.......Birjis Qadr|1845:1893|` },
    { n: 'Wallajah', f: 'carnatic', from: 1744, to: 1801, t: `
Anwaruddin Khan|1672:1749|
.Mahfuz Khan|:1778|
.Muhammad Ali Wallajah|1717:1795|Khadija Begum
..Umdat ul-Umara|1748:1801|
..Amir ul-Umara|1750:1788|` },
    { n: 'House of Hyder', f: 'mysore', from: 1761, to: 1799, t: `
Hyder Ali|c1720:1782|Fakhr-un-Nisa
.Tipu Sultan|1750:1799|Ruqayya Banu; Khadija Zaman Begum
..Fateh Hyder|1777:1815|
.Abdul Karim||a daughter of the Nawab of Savanur` },
    { n: 'Wodeyar', f: 'mysore', from: 1578, to: 1760, t: `
Raja Wodeyar|1552:1617|
.Narasaraja||
..Chamaraja Wodeyar V|1606:1637|
Kanthirava Narasaraja|1615:1659|
Dodda Devaraja|:1673|
Chikka Devaraja|1645:1704|
.Kanthirava II|1672:1714|
..Krishnaraja I|1702:1732|` },
    { n: 'Sukerchakia', f: 'sikh', from: 1750, to: 1849, t: `
Charat Singh|:1770|Desan Kaur
.Maha Singh|1756:1792|Raj Kaur
..Ranjit Singh|1780:1839|Mehtab Kaur; Datar Kaur; Jind Kaur; Guddan@kangra
...Kharak Singh|1801:1840|Chand Kaur
....Nau Nihal Singh|1821:1840|
...Sher Singh|1807:1843|
....Partap Singh|1831:1843|
...Tara Singh|1807:1859|
...Duleep Singh|1838:1893|` },
    { n: 'Durrani', f: 'durrani', from: 1747, to: 1823, t: `
Ahmad Shah Durrani|1722:1772|Hazrat Begum@mughal
.Sulaiman Mirza||
.Timur Shah|1748:1793|Gauhar Afroz Begum@mughal
..Humayun Mirza||
..Zaman Shah|1767:1844|
..Mahmud Shah|1769:1829|
..Shah Shuja|1785:1842|Wafa Begum` },
    { n: 'Barakzai', f: 'durrani', from: 1824, to: 1929, t: `
Payinda Khan|1758:1799|
.Fateh Khan Barakzai|1777:1818|
.Dost Mohammad|1793:1863|
..Akbar Khan|1816:1847|
..Afzal Khan|1815:1867|
...Abdur Rahman|1844:1901|
..Sher Ali|1825:1879|` },
    { n: 'Shah of Gorkha', f: 'nepal', from: 1716, to: 1847, t: `
Nara Bhupal Shah|1697:1743|Chandraprabhavati; Kaushalyavati
.Prithvi Narayan Shah|1723:1775|Indra Kumari; Narendra Rajya Laxmi
..Pratap Singh Shah|1751:1777|Rajendra Laxmi
...Rana Bahadur Shah|1775:1806|Raj Rajeshwari; Kantavati
....Girvan Yuddha|1797:1816|
.....Rajendra|1813:1881|Samrajya Laxmi; Rajya Laxmi
..Bahadur Shah|1757:1797|` },
    { n: 'Tungkhungia', f: 'ahom', from: 1681, to: 1826, t: `
Gadadhar Singha|:1696|Jaymoti
.Rudra Singha|c1665:1714|
..Siva Singha|:1744|Phuleshwari; Ambika; Sarbeswari
..Pramatta Singha|:1751|
..Rajeswar Singha|:1769|Kuranganayani@manipur
..Lakshmi Singha|:1780|
...Gaurinath Singha|:1795|` },
    { n: 'Ahom', f: 'ahom', from: 1228, to: 1663, t: `
Sukaphaa|:1268|
.Suteuphaa|:1281|
Suhungmung|:1539|
.Suklenmung|:1552|Chao-Ching
..Sukhaamphaa|:1603|
...Pratap Singha|:1641|
Jayadhwaj Singha|:1663|
.*Ramani Gabharu|1657:1684|Prince Azam@mughal` },
    { n: 'Ningthouja', f: 'manipur', from: 1709, to: 1834, t: `
Charairongba|:1709|
.Pamheiba|1690:1751|
..Gaurisiam|:1763|
...Bhagyachandra|1748:1799|
....*Kuranganayani||Rajeswar Singha@ahom
....*Bimbavati Manjuri||
....Marjit Singh||
....Gambhir Singh|1788:1834|` },
    { n: 'Koch', f: 'kamata', from: 1515, to: 1621, t: `
Biswa Singha|:1540|
.Nara Narayan|:1587|Bhanumati
..Lakshmi Narayan|:1627|
.Chilarai|1510:1571|
..Raghudev|:1603|
...Parikshit||` },
    { n: 'Newalkar', f: 'jhansi', from: 1769, to: 1858, t: `
Raghunath Hari|:1796|
.Shivrao Bhau|:1814|
..Gangadhar Rao|:1853|Rani Lakshmibai
...Damodar Rao, adopted|1849:1906|` },
    { n: 'Dogra', f: 'jammu', from: 1808, to: 1900, t: `
Kishore Singh|:1822|
.Gulab Singh|1792:1857|Nihal Kaur
..Ranbir Singh|1830:1885|
...Pratap Singh|1848:1925|
.Dhian Singh|1796:1843|
..Hira Singh|1816:1844|
.Suchet Singh|1801:1844|` },
    { n: 'Nawabs of Bhopal', f: 'bhopal', from: 1723, to: 1900, t: `
Dost Muhammad Khan|:1728|Fatah Bibi
.Yar Muhammad Khan|:1742|Mamola Bai
..Faiz Muhammad Khan|1731:1777|
..Hayat Muhammad Khan|1736:1807|
Wazir Muhammad Khan|1766:1816|
.Nazar Muhammad Khan|:1819|Qudsia Begum
..*Sikandar Begum|1817:1868|Jahangir Muhammad Khan
...*Shah Jahan Begum|1838:1901|` },
    { n: 'Katoch', f: 'kangra', from: 1751, to: 1828, t: `
Ghamand Chand|:1774|
.Tegh Chand|:1775|
..Sansar Chand|c1765:1823|
...Anirudh Chand|:1831|` },
    { n: 'Nayakas of Madurai', f: 'madurai', from: 1529, to: 1736, t: `
Viswanatha Nayaka|:1564|
.Krishnappa Nayaka|:1572|
Tirumala Nayaka|:1659|
.Muttu Virappa||
..Chokkanatha Nayak|:1682|Rani Mangammal
...Muttu Virappa III|:1689|Muttammal
....Vijayaranga Chokkanatha|1689:1732|Meenakshi` },
    { n: 'Nayakas of Keladi', f: 'ikkeri', from: 1499, to: 1763, t: `
Sadashiva Nayaka||
Shivappa Nayaka|:1660|
.Somashekhara Nayaka|:1677|Keladi Chennamma
..Basavappa Nayaka, adopted|:1714|` },
    { n: 'Karkota', f: 'kashmir', from: 625, to: 855, t: `
Durlabhavardhana|:c662|Anangalekha
.Durlabhaka||Narendraprabha
..Chandrapida|:c720|Prakashadevi
..Tarapida|:c724|
..Lalitaditya Muktapida|:c760|Kamaladevi; Chakramardika
...Vajraditya||
....Jayapida|:c813|Kalyanadevi` },
    { n: 'Lohara', f: 'kashmir', from: 950, to: 1171, t: `
Simharaja of Lohara||a daughter of Bhima@shahi
.*Didda|c924:1003|Kshemagupta
..Abhimanyu|:972|
.Udayaraja||
..Sangramaraja|:1028|Shrilekha
...Ananta|:1081|Suryamati
....Kalasha|:1089|
.....Harsha of Kashmir|1059:1101|` },
    { n: 'Hindu Shahi', f: 'shahi', from: 850, to: 1026, t: `
Kallar||
Kamalavarman||
.Bhimadeva|:c964|
Jayapala|:1001|
.Anandapala|:c1011|
..Trilochanapala|:1021|
...Bhimapala|:1026|
..*Tribhuvanadevi||` },
    { n: 'Paramara', f: 'paramara', from: 945, to: 1055, t: `
Siyaka|:c973|Vadaja
.Munja|:c997|
.Sindhuraja|:c1010|Shashiprabha
..Bhoja|:1055|Lilavati
..Udayaditya|:c1088|` }
  ];
  /* courts without a ruling house: assemblies, companies, armies, governors sent from elsewhere */
  S.NO_HOUSE = 'gana nagahills portuguese danish british dutch french japan ina xforce prati suvarna lahore pathan musunuri local'.split(' ');
})();

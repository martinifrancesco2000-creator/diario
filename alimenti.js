// Valori per 100 g di parte edibile. Fonte: CREA, Centro di ricerca Alimenti e Nutrizione,
// Tabelle di Composizione degli Alimenti (alimentinutrizione.it), agg. dicembre 2019.
// codice CREA | nome | categoria | kcal | proteine | carboidrati | grassi | fibra | altri nomi | grammi di un pezzo
const CREA = `
000800|Pasta di semola, cruda|Cereali|341|13.5|72.7|1.2|1.7|pasta,spaghetti,penne,fusilli,rigatoni,maccheroni,farfalle,linguine
000805|Pasta di semola, cotta|Cereali|175|6.9|37.3|0.6|0.9|pasta cotta
000850|Pasta integrale, cruda|Cereali|330|13.3|64.8|2.2|7.1|
000870|Pasta all'uovo secca, cruda|Cereali|346|13.0|71.0|2.4|3.2|tagliatelle,fettuccine,pasta uovo
000100|Riso, crudo|Cereali|334|6.7|80.4|0.4|1|riso,risotto
000105|Riso, cotto|Cereali|100|2.0|24.2|0.1|0.2|
000110|Riso integrale, crudo|Cereali|341|7.5|77.4|1.9|1.9|
000020|Farro perlato, crudo|Cereali|353|14.6|69.3|2.4|6.5|farro
000090|Orzo perlato, crudo|Cereali|346|9.4|73.7|1.5|9.2|orzo
000045|Couscous, crudo|Cereali|361|13.7|76.5|1.1|4.5|couscous,cous cous,cuscus
000096|Quinoa, cruda|Cereali|376|15.4|57.8|8.1|12.2|quinoa
000076|Polenta, cotta|Cereali|73|0.9|17.8|0.04|0.9|polenta
006590|Gnocchi di patate, crudi|Cereali|164|3.9|37.9|0.3|1.9|gnocchi
000530|Pane bianco|Pane e forno|268|8.1|59.5|0.5|3.8|pane,panino
000550|Pane integrale|Pane e forno|224|8.5|44.1|1.3|6.5|
000560|Pane, rosetta|Pane e forno|275|9.0|57.6|1.9|3.1|rosetta,michetta|50
000570|Pangrattato|Pane e forno|357|10.1|77.8|2.1|3.2|pan grattato
000220|Farina 00|Pane e forno|323|11.0|71.6|0.7|2.2|farina
000720|Pizza con pomodoro e mozzarella|Pane e forno|255|12.1|35.5|7.6|2.5|pizza,pizza margherita
000700|Pizza bianca|Pane e forno|306|7.9|57.9|5.9|2.3|focaccia
001020|Crackers salati|Pane e forno|386|9.4|67.5|10|2.8|crackers,cracker
001500|Fette biscottate|Pane e forno|387|11.3|75.0|6|3.5|fetta biscottata|8
002000|Grissini|Pane e forno|421|11.3|65.1|13.9|3.5|
003020|Corn flakes|Colazione|367|6.6|87.4|0.8|2.8|cornflakes,cereali
003030|Fiocchi d'avena|Colazione|367|8.0|66.8|7.5|8.3|avena
003040|Muesli|Colazione|374|9.7|71.7|6.0|6.4|
000900|Biscotti frollini|Colazione|426|7.2|71.7|13.8|1.9|biscotti,biscotto
000950|Biscotti secchi|Colazione|404|6.6|80.4|7.9|2.6|
002510|Croissant|Colazione|362|8.3|38.0|20.3|1.6|cornetto,brioche
004010|Ceci in scatola, scolati|Legumi|111|6.7|13.9|2.3|5.7|ceci
004000|Ceci secchi, crudi|Legumi|343|20.9|46.9|6.3|13.6|
004130|Fagioli borlotti in scatola, scolati|Legumi|102|6.7|15.9|0.5|5.5|borlotti,fagioli
004210|Fagioli cannellini in scatola, scolati|Legumi|86|6.0|12.5|0.6|4.8|cannellini
004510|Lenticchie in scatola, scolate|Legumi|91|5.0|15.4|0.5|4.2|lenticchie
004500|Lenticchie secche, crude|Legumi|319|22.7|51.1|1|13.8|
004730|Piselli surgelati|Legumi|61|5.4|6.5|0.3|6.3|piselli
004310|Fagiolini, crudi|Verdure|24|2.1|2.4|0.1|2.9|fagiolini
008540|Mandorle|Frutta secca|628|22.0|4.6|55.3|12.7|
008550|Nocciole|Frutta secca|671|13.8|6.1|64.1|8.1|
008570|Noci|Frutta secca|702|14.3|5.1|68.1|6.2|
008600|Pistacchi|Frutta secca|629|18.1|8.1|56.1|10.6|
008500|Arachidi tostate|Frutta secca|620|29.0|8.5|50|10.9|arachidi,noccioline
008610|Anacardi|Frutta secca|604|15.0|33|46|3|
009010|Burro d'arachidi|Frutta secca|625|24.9|8.0|53.7|6.0|burro arachidi
005300|Cipolle, crude|Verdure|28|1.0|5.7|0.1|1.0|cipolla
005110|Broccoli, crudi|Verdure|33|3.0|3.1|0.4|3.1|broccoli,broccolo
005120|Carciofi, crudi|Verdure|33|2.7|2.5|0.2|5.5|carciofo
005150|Carote, crude|Verdure|41|1.1|7.6|0.2|3.1|carota
005160|Cavolfiore, crudo|Verdure|30|3.2|2.7|0.2|2.4|
005220|Cetrioli|Verdure|16|0.7|1.8|0.5|0.8|cetriolo
005320|Finocchi, crudi|Verdure|15|1.2|1.5|0|2.2|finocchio
005410|Lattuga|Verdure|22|1.8|2.2|0.4|1.5|insalata
005500|Melanzane, crude|Verdure|23|1.0|2.6|0.4|2.6|melanzana
006000|Funghi champignon, crudi|Verdure|24|3.7|0.8|0.2|2.3|funghi,prataioli
006500|Patate, crude|Verdure|72|2.0|16.0|0.1|1.8|patate,patata
006511|Patate arrosto|Verdure|152|2.9|25.7|4.5|1.8|patate al forno
006517|Patate fritte|Verdure|192|3.9|29.9|6.7|2.2|patatine fritte
005600|Peperoni, crudi|Verdure|26|0.9|4.2|0.3|1.9|peperone
006600|Pomodori da insalata|Verdure|19|1.2|2.8|0.2|1.0|pomodori,pomodoro
006650|Pomodorini ciliegino|Verdure|37|1.1|7.2|0.4|1.0|pomodorini
006670|Passata di pomodoro|Verdure|21|1.3|3.0|0.2|1.5|passata,sugo
006680|Pomodori pelati|Verdure|22|1.2|3.0|0.5|0.9|pelati
005440|Radicchio rosso|Verdure|19|1.4|1.6|0.1|3.0|radicchio
005700|Spinaci, crudi|Verdure|35|3.4|2.9|0.7|1.9|spinaci
005730|Zucchine, crude|Verdure|16|1.5|1.7|0.1|1.2|zucchine,zucchina
005720|Zucca gialla|Verdure|29|1.1|3.5|0.1|5.5|zucca
005680|Sedano|Verdure|23|2.3|2.4|0.2|1.6|
005080|Bieta, cruda|Verdure|15|1.3|1.8|0.1|1.2|bietole
005040|Asparagi, crudi|Verdure|33|3.6|3.3|0.2|2.0|asparagi
905010|Minestrone, cotto|Verdure|45|2.0|7.8|0.4|2.1|minestrone
000070|Mais in scatola, sgocciolato|Verdure|105|3.4|20.5|1.3|1.4|mais
005000|Aglio|Verdure|53|8.4|1.0|0.8|4.3|
007120|Mela con buccia|Frutta|44|0.2|10.0|0|2.6|mela,mele|150
007510|Banana|Frutta|76|1.2|17.4|0.3|1.8|banana,banane|120
007260|Pera senza buccia|Frutta|43|0.3|8.8|0.1|3.8|pera,pere|150
008000|Arancia|Frutta|37|0.7|7.8|0.2|1.6|arancia,arance|150
008060|Mandarini|Frutta|76|0.9|17.6|0.3|1.7|mandarino|70
007730|Fragole|Frutta|30|0.9|5.3|0.4|1.6|
007570|Kiwi|Frutta|48|1.2|9.0|0.6|2.2||75
007290|Pesca con buccia|Frutta|28|0.7|5.8|0|1.9|pesca,pesche|150
007000|Albicocche|Frutta|42|0.4|9.8|0.1|1.5|albicocca|50
007710|Ciliegie|Frutta|48|0.8|11.0|0.1|1.3|ciliege
007380|Uva|Frutta|64|0.5|15.6|0.1|1.5|
007040|Anguria|Frutta|16|0.4|3.7|0|0.2|cocomero
007230|Melone|Frutta|34|0.8|7.4|0.2|0.7|
007460|Ananas|Frutta|42|0.5|10.0|0|1|
007490|Avocado|Frutta|238|4.4|1.8|23|3.3|
007760|Mirtilli|Frutta|49|0.9|10.1|0.2|3.1|
007340|Prugne|Frutta|45|0.5|10.5|0.1|1.5|prugna|50
007630|Datteri secchi|Frutta|270|2.7|63.1|0.6|8.7|datteri
008040|Succo di limone|Frutta|10|0.2|2.5|0|0|limone
008820|Olive verdi|Frutta|148|0.8|1|15|3|olive
008810|Olive nere|Frutta|243|1.6|0.8|25.1|3.9|
106850|Fesa di tacchino, cruda|Carne|107|24.0|0|1.2|0|tacchino,petto di tacchino
101170|Filetto di manzo, crudo|Carne|127|20.5|0|5.0|0|filetto di vitellone
122410|Salmone affumicato|Pesce|147|25.4|1.2|4.5|0|
123610|Tonno sott'olio, sgocciolato|Pesce|192|25.2|0|10.1|0|tonno,tonno olio
106500|Petto di pollo, crudo|Carne|100|23.3|0|0.8|0|pollo
106506|Petto di pollo, cotto in padella|Carne|129|30.2|0|0.9|0|pollo cotto
106613|Sovracoscia di pollo al forno, senza pelle|Carne|188|28.3|0|8.3|0|coscia di pollo
106203|Pollo al forno, con pelle|Carne|200|27.1|0|10.2|0|pollo arrosto
101130|Manzo magro, crudo|Carne|117|21.5|0|3.4|0|manzo,carne,carne di manzo,fettina di manzo,bistecca di manzo,vitellone,macinato magro
101120|Manzo, tagli anteriori, crudo|Carne|145|20.5|0|7.0|0|macinato,carne macinata
101520|Filetto di vitello, crudo|Carne|107|20.7|0|2.7|0|vitello
105230|Bistecca di maiale, cruda|Carne|157|21.3|0|8.0|0|maiale,carne di maiale
105210|Lonza di maiale, cruda|Carne|146|20.7|0|7.0|0|lonza,lombo di maiale
107010|Coniglio, crudo|Carne|118|19.9|0|4.3|0|coniglio
110710|Salsiccia di suino, cruda|Carne|304|15.4|0.6|26.7|0|salsiccia
110020|Bresaola|Salumi|152|33.1|0.4|2.0|0|
110200|Mortadella|Salumi|288|15.7|0|25.0|0|
110310|Pancetta|Salumi|337|20.9|0|28.1|0|
110400|Prosciutto cotto|Salumi|138|15.7|1.7|7.6|0|
110510|Prosciutto crudo di Parma|Salumi|269|25.9|0.3|18.3|0|prosciutto crudo,crudo
110640|Salame Milano|Salumi|385|25.4|1.1|31.0|0|salame
110800|Speck|Salumi|299|30.7|1.2|19.1|0|
110900|Wurstel di suino|Salumi|250|13.2|1.9|21.1|0|wurstel
123550|Tonno al naturale, sgocciolato|Pesce|103|25.1|0|0.3|0|tonno naturale,tonno in salamoia
123500|Tonno fresco, crudo|Pesce|159|21.5|0.1|8.1|0|tonno fresco
122400|Salmone, crudo|Pesce|185|18.4|1|12|0|salmone
121410|Merluzzo, crudo|Pesce|71|17.0|0|0.3|0|merluzzo,nasello
121490|Bastoncini di pesce|Pesce|191|11.0|15.0|10.1|0|bastoncini
121730|Orata d'allevamento, cruda|Pesce|159|19.7|1.2|8.4|0|orata
123220|Spigola d'allevamento, cruda|Pesce|149|21.3|0.8|6.8|0|spigola,branzino
123100|Sogliola, cruda|Pesce|83|16.9|0.8|1.4|0|sogliola
128100|Gamberi, crudi|Pesce|71|13.6|2.9|0.6|0|gamberi,gamberetti
127150|Polpo, crudo|Pesce|57|10.6|1.4|1.0|0|polpo
127100|Calamari, crudi|Pesce|68|12.6|0.6|1.7|0|calamari,calamaro
127120|Cozze|Pesce|84|11.7|3.4|2.7|0|cozza
127170|Vongole|Pesce|65|9.8|3.9|1.2|0|vongola
123000|Sgombro, crudo|Pesce|170|17.0|0.5|11.1|0|sgombro
120010|Alici, crude|Pesce|96|16.8|1.5|2.6|0|alici,acciughe
181100|Uovo intero|Uova|128|12.4|0|8.7|0|uovo,uova|50
182010|Albume|Uova|43|10.7|0|0|0|albumi
183010|Tuorlo|Uova|325|15.8|0|29.1|0|tuorli
135820|Latte parzialmente scremato|Latte e yogurt|46|3.2|5.1|1.6|0|latte
135810|Latte intero|Latte e yogurt|63|3.3|4.7|3.6|0|
135030|Latte scremato|Latte e yogurt|36|3.6|5.3|0.2|0|
150010|Yogurt bianco intero|Latte e yogurt|66|3.8|4.3|3.9|0|yogurt,yogurt bianco,yogurt intero
150015|Yogurt 0% grassi|Latte e yogurt|42|4.7|6.0|0.1|0|yogurt magro
150020|Yogurt greco intero|Latte e yogurt|115|6.4|2.0|9.1|0|yogurt greco
150500|Yogurt intero alla frutta|Latte e yogurt|80|3.4|10.5|2.8|1.0|yogurt alla frutta
140400|Panna da cucina|Latte e yogurt|233|2.7|4.0|23.0|0|panna
164820|Mozzarella|Formaggi|253|18.7|0.7|19.5|0|
164811|Mozzarella di bufala|Formaggi|257|14.1|1.4|21.7|0|bufala
166000|Parmigiano Reggiano|Formaggi|397|32.4|0|29.7|0|parmigiano,formaggio grattugiato
162410|Grana Padano|Formaggi|392|33.9|0|28.5|0|grana
166820|Ricotta di vacca|Formaggi|146|8.8|3.5|10.9|0|ricotta
166060|Pecorino romano|Formaggi|409|26.0|1.8|33.1|0|pecorino
162050|Formaggio spalmabile|Formaggi|313|8.6|0|31.0|0|
162400|Gorgonzola|Formaggi|324|19.1|1|27.1|0|
161610|Emmental|Formaggi|403|28.5|3.6|30.6|0|
162020|Fontina|Formaggi|361|24.5|0.8|28.9|0|
167200|Scamorza|Formaggi|334|25.0|1|25.6|0|
167250|Stracchino|Formaggi|300|18.5|0|25.1|0|
162000|Feta|Formaggi|250|15.6|1.5|20.2|0|
170010|Fiocchi di formaggio magro|Formaggi|115|9.7|3.2|7.1|0|fiocchi di latte
009210|Olio extravergine di oliva|Condimenti|899|0|0|99.9|0|olio,olio di oliva,olio extravergine,olio evo
009650|Olio di girasole|Condimenti|899|0|0|99.9|0|olio di semi
190010|Burro|Condimenti|758|0.8|1.1|83.4|0|
502760|Maionese|Condimenti|655|4.3|2.1|70|0|
502260|Ketchup|Condimenti|100|2.1|24|0|0.9|
PC0008|Pesto alla genovese|Condimenti|250|11.0|1.8|21.8|1.3|pesto
PC0007|Ragù alla bolognese|Condimenti|196|12.0|1.9|15.4|0.9|ragù
201500|Zucchero|Dolci|392|0|104.5|0|0|
210010|Miele|Dolci|304|0.6|80.3|0|0|
204500|Marmellata|Dolci|227|0.5|58.7|0|2.2|confettura
203020|Cioccolato fondente|Dolci|531|6.6|49.7|33.6|8|cioccolato
203010|Cioccolato al latte|Dolci|552|7.3|50.5|36.3|3.2|
203500|Crema di nocciole e cacao|Dolci|537|6.9|58.1|32.4|0|crema di nocciole,nutella
508010|Cacao amaro in polvere|Dolci|355|20.4|11.5|25.6|0|cacao
206040|Gelato fior di latte|Dolci|218|4.2|20.7|13.7|0|gelato
216000|Panettone|Dolci|337|6.4|56.2|10.7|2.1|
PC0037|Pasta alla carbonara, pronta|Piatti pronti|245|10.8|28.4|10.3|1.2|carbonara,pasta alla carbonara
PC0048|Lasagna, pronta|Piatti pronti|196|11.7|13.4|10.8|0.8|lasagna,lasagne
PC0042|Parmigiana di melanzane, pronta|Piatti pronti|242|7.0|4.0|21|4.8|parmigiana
PC0001|Pizza napoletana margherita|Piatti pronti|235|10.7|27.4|9.3|2.7|pizza napoletana
405020|Vino rosso|Bevande|75|0|0|0|0|vino
404010|Birra chiara|Bevande|34|0.2|3.5|0|0|birra
409000|Spumante|Bevande|87|0|0.6|0|0|prosecco
`;
const ALIMENTI = CREA.trim().split('\n').map(r => {
  const [cod, n, cat, k, p, c, l, f, alias, pz] = r.split('|');
  return { id: 'crea' + cod, n, cat, k: +k, p: +p, c: +c, l: +l, f: +f,
    alias: alias ? alias.split(',') : [], pz: pz ? +pz : 0, fonte: 'CREA' };
});

const DEFAULT_CATS = [
{id:"abc",name:"Renten-ABC",short:"Renten-ABC",color:"#1f6feb",group:"Rente",qs:[
{p:100,t:"mc",q:"Nach welchem Prinzip funktioniert die gesetzliche Rente? Die Beiträge von heute bezahlen direkt die Renten von heute.",c:["Sparschwein-Prinzip","Umlageverfahren","Kapitaldeckungsverfahren","Gießkannen-Prinzip"],k:1,i:"Im Umlageverfahren wird nichts angespart: Was diesen Monat eingezahlt wird, geht diesen Monat an die Rentnerinnen und Rentner.",h:"Das Geld wird sofort wieder „umgelegt“."},
{p:100,t:"mc",q:"Wer bezahlt den Rentenbeitrag von 18,6 % des Bruttolohns?",c:["Nur die Arbeitnehmer:innen","Nur der Arbeitgeber","Beide je zur Hälfte","Der Staat allein"],k:2,i:"Arbeitnehmer:in und Arbeitgeber zahlen je 9,3 %. Auf der Lohnabrechnung steht der Arbeitnehmeranteil als „RV“.",h:"Fair geteilt ist halb gewonnen."},
{p:200,t:"open",q:"Wie heißt das ungeschriebene Abkommen: Die Jungen zahlen für die Alten und vertrauen darauf, dass später die nächste Generation für sie zahlt?",a:"Generationenvertrag",i:"Unterschrieben hat ihn niemand. Er funktioniert nur, solange genug Junge einzahlen.",h:"Es geht um Generationen und es ist eine Art Vertrag."},
{p:200,t:"mc",q:"Mit welchem Alter liegt nach heutigem Gesetz die reguläre Altersgrenze für alle ab Jahrgang 1964, also auch für euch?",c:["63","65","67","70"],k:2,i:"Die Regelaltersgrenze steigt schrittweise auf 67. Ob es dabei bleibt, wird politisch heftig diskutiert.",h:"Es ist eine ungerade Zahl."},
{p:300,t:"open",q:"Wie heißt der Wert, der festlegt, wie viele Euro Monatsrente ein Jahr Arbeit mit Durchschnittsverdienst bringt?",a:"Der aktuelle Rentenwert: seit 1. Juli 2026 sind es 42,52 € (vorher 40,79 €).",i:"Ein Jahr Durchschnittsverdienst ergibt einen Entgeltpunkt. Entgeltpunkte mal Rentenwert ergibt die Monatsrente.",h:"Er heißt „aktueller …wert“."},
{p:300,t:"mc",q:"Was bedeutet die „Haltelinie 48 Prozent“ aus dem Rentenpaket 2025?",c:["Das Rentenniveau darf bis 2031 nicht unter 48 % fallen","Höchstens 48 % der Älteren bekommen Rente","Der Rentenbeitrag darf höchstens 48 % sein","Man muss 48 Jahre einzahlen"],k:0,i:"Das Rentenniveau vergleicht eine Standardrente (45 Jahre Durchschnittsverdienst) mit dem Durchschnittslohn. Die Garantie gilt bis 2031.",h:"Es geht um das Rentenniveau."}]},
{id:"schaetz",name:"Schätz mal!",short:"Schätz mal!",color:"#e8590c",group:"Rente",qs:[
{p:100,t:"est",q:"Wie viele Euro Monatsrente bringt ein Jahr Arbeit mit Durchschnittsverdienst (seit Juli 2026)?",a:"42,52 €",i:"Wer 45 Jahre lang genau Durchschnitt verdient, kommt so auf rund 1.913 € brutto im Monat.",h:"Zwischen 30 und 50 €."},
{p:100,t:"est",q:"Wie viel Prozent vom Bruttolohn gehen insgesamt in die Rentenversicherung?",a:"18,6 %",i:"Je 9,3 % zahlen Arbeitnehmer:in und Arbeitgeber.",h:"Knapp ein Fünftel."},
{p:200,t:"est",q:"Wie viele Jahre beziehen Frauen im Durchschnitt Rente (2025)?",a:"rund 22,2 Jahre (Männer rund 19,1 Jahre)",i:"1975 waren es bei Frauen noch 13,2 Jahre. Wir leben länger, also wird die Rente länger gezahlt.",h:"Mehr als 20."},
{p:200,t:"est",q:"Wie viele Menschen zahlen aktiv in die gesetzliche Rentenversicherung ein (aktiv Versicherte, 2024)?",a:"rund 40,1 Millionen",i:"1999 waren es noch 33,3 Millionen. Der Zuwachs kommt vor allem durch mehr Beschäftigte mit ausländischer Staatsangehörigkeit.",h:"Gut die Hälfte aller Menschen in Deutschland."},
{p:300,t:"est",q:"Auf 100 Rentner:innen kamen 1957 rechnerisch 373 Beitragszahlende. Wie viele sind es heute?",a:"rund 212",i:"Aus fast 4 zu 1 ist rund 2 zu 1 geworden. Genau darum geht es in eurem Projekt: Reicht das noch?",h:"Ungefähr die Hälfte von damals, eher etwas mehr."},
{p:300,t:"est",q:"Wie hoch ist die durchschnittliche Altersrente von Männern nach mindestens 35 Versicherungsjahren (brutto, 2025)?",a:"rund 1.967 € (Frauen: rund 1.520 €)",i:"Gesprächsanlass: Warum bekommen Frauen im Schnitt deutlich weniger? Stichworte Teilzeit, Kindererziehung, Lohnlücke.",h:"Knapp unter 2.000 €."}]},
{id:"wahr",name:"Wahr oder Quatsch?",short:"Wahr oder Quatsch?",color:"#2b8a3e",group:"Rente",qs:[
{p:100,t:"mc",q:"„Meine Rente wird später aus einem großen Sparschwein bezahlt, in das ich selbst eingezahlt habe.“",c:["Wahr","Quatsch"],k:1,i:"Quatsch. Im Umlageverfahren wird das Geld sofort an die heutigen Rentner:innen ausgezahlt.",h:"Denkt an das Umlageverfahren."},
{p:100,t:"mc",q:"„Die Renten sind im Juli 2026 um mehr als 4 Prozent gestiegen.“",c:["Wahr","Quatsch"],k:0,i:"Wahr. Die Renten stiegen zum 1. Juli 2026 um 4,24 %.",h:"Die Löhne waren 2025 kräftig gestiegen."},
{p:200,t:"mc",q:"„Wer nach Erreichen des Rentenalters weiterarbeitet, darf seit 2026 bis zu 2.000 € im Monat steuerfrei verdienen.“",c:["Wahr","Quatsch"],k:0,i:"Wahr. Das ist die sogenannte Aktivrente. Sie soll Ältere zum Weiterarbeiten bewegen.",h:"Die Regierung nennt das „Aktivrente“."},
{p:200,t:"mc",q:"„In die Rentenkasse fließt nur Geld aus Beiträgen, kein Steuergeld.“",c:["Wahr","Quatsch"],k:1,i:"Quatsch. Der Bund schießt jedes Jahr über 100 Milliarden Euro Steuergeld zu, den Bundeszuschuss.",h:"Ohne Hilfe vom Staat ginge es nicht."},
{p:300,t:"mc",q:"„Jeder, der in Deutschland lebt, bekommt im Alter automatisch eine gesetzliche Rente, auch ohne je eingezahlt zu haben.“",c:["Wahr","Quatsch"],k:1,i:"Quatsch. Rente gibt es für Beitragszeiten (mindestens 5 Jahre). Wer im Alter zu wenig hat, kann Grundsicherung im Alter beantragen, das ist aber keine Rente.",h:"Rente hat mit Beiträgen zu tun."},
{p:300,t:"mc",q:"„Ab 2027 soll der Staat für Kinder 10 € im Monat in ein Vorsorgedepot einzahlen.“",c:["Wahr","Quatsch"],k:0,i:"Wahr. Die Frühstart-Rente: zunächst für die Jahrgänge 2020 und 2021, bis zum 18. Geburtstag. Der Bundestag hat sie im Oktober 2026 beschlossen.",h:"Sie heißt „Frühstart-Rente“."}]},
{id:"damals",name:"Damals & heute",short:"Damals & heute",color:"#9c36b5",group:"Rente",qs:[
{p:100,t:"mc",q:"Welcher Reichskanzler führte 1889 die erste gesetzliche Alters- und Invaliditätsversicherung ein?",c:["Otto von Bismarck","Konrad Adenauer","Helmut Kohl","Kaiser Wilhelm I."],k:0,i:"Bismarck wollte damit auch die Arbeiterbewegung schwächen. Sozialpolitik war also von Anfang an Machtpolitik.",h:"Nach ihm sind Heringe benannt."},
{p:100,t:"mc",q:"Ab welchem Alter gab es 1889 Altersrente?",c:["60","65","67","70"],k:3,i:"70! Das erlebten damals nur wenige. Ab 1916 lag die Grenze bei 65.",h:"Höher als heute."},
{p:200,t:"mc",q:"In welchem Jahr kam die große Reform mit Umlageverfahren und „dynamischer Rente“, die mit den Löhnen steigt?",c:["1918","1957","1990","2001"],k:1,i:"1957 unter Kanzler Adenauer. Die Renten stiegen damals auf einen Schlag um rund 60 %.",h:"In der Zeit des Wirtschaftswunders."},
{p:200,t:"mc",q:"Wie viele Kinder bekam eine Frau 1957 in Westdeutschland im Schnitt, und wie viele heute?",c:["1,5 und heute 1,2","2,3 und heute 1,35","3,5 und heute 2,0","2,0 und heute 2,0"],k:1,i:"Weniger Kinder heißt später weniger Beitragszahlende. Das ist ein Kernproblem des Umlageverfahrens.",h:"Heute sind es deutlich weniger als 2."},
{p:300,t:"open",q:"Welche staatlich geförderte private Zusatzrente wurde 2002 eingeführt? Sie ist nach dem damaligen Arbeitsminister benannt.",a:"Die Riester-Rente (Walter Riester)",i:"Sie sollte das sinkende Rentenniveau ausgleichen, gilt aber vielen als zu teuer und kompliziert.",h:"Reimt sich fast auf „Priester“."},
{p:300,t:"mc",q:"Um wie viele Jahre ist die durchschnittliche Rentenbezugsdauer von Frauen zwischen 1975 und 2025 gestiegen?",c:["um 2 Jahre","um 5 Jahre","um 9 Jahre","um 15 Jahre"],k:2,i:"Von 13,2 auf 22,2 Jahre. Bei Männern von 10,6 auf 19,1 Jahre.",h:"Fast eine Verdopplung."}]},
{id:"sozial",name:"Sozialstaat & Versicherung",short:"Sozialstaat",color:"#0c8599",group:"Rente",qs:[
{p:100,t:"mc",q:"Wie viele Zweige hat die gesetzliche Sozialversicherung in Deutschland?",c:["3","4","5","7"],k:2,i:"Kranken-, Unfall-, Renten-, Arbeitslosen- und Pflegeversicherung.",h:"So viele Finger hat eine Hand."},
{p:100,t:"mc",q:"Welche Sozialversicherung kam als jüngste dazu, nämlich 1995?",c:["Krankenversicherung","Arbeitslosenversicherung","Pflegeversicherung","Unfallversicherung"],k:2,i:"Die Pflegeversicherung ist die fünfte Säule. Älteste ist die Krankenversicherung von 1883.",h:"Sie wird mit der älter werdenden Gesellschaft immer wichtiger."},
{p:200,t:"mc",q:"Welche Sozialversicherung bezahlt der Arbeitgeber ganz allein?",c:["Rentenversicherung","Unfallversicherung","Pflegeversicherung","Krankenversicherung"],k:1,i:"Die gesetzliche Unfallversicherung (Berufsgenossenschaft). Sie gilt übrigens auch für euch auf dem Schulweg.",h:"Sie hilft z. B. nach einem Sturz auf dem Schulweg."},
{p:200,t:"mc",q:"In welchem Artikel des Grundgesetzes steht, dass Deutschland ein „demokratischer und sozialer Bundesstaat“ ist?",c:["Artikel 1","Artikel 20","Artikel 38","Artikel 146"],k:1,i:"Artikel 20 Absatz 1, das Sozialstaatsprinzip. Es gehört zu den Grundsätzen, die nicht abgeschafft werden dürfen.",h:"Eine runde Zahl."},
{p:300,t:"open",q:"Erklärt in einem Satz das Solidaritätsprinzip.",a:"Alle zahlen nach ihrem Einkommen ein und bekommen Leistungen nach ihrem Bedarf: Die Starken tragen die Schwachen.",i:"Beispiel Krankenversicherung: Wer mehr verdient, zahlt mehr, bekommt aber dieselbe Behandlung.",h:"Einer für alle, alle für einen."},
{p:300,t:"open",q:"Erklärt in einem Satz das Subsidiaritätsprinzip.",a:"Zuerst hilft man sich selbst oder die kleinere Gemeinschaft (z. B. Familie). Der Staat springt erst ein, wenn das nicht reicht.",i:"Darum muss man z. B. erst eigenes Vermögen einsetzen, bevor es Grundsicherung gibt.",h:"Der Staat kommt erst als Letztes."}]},
{id:"summ",name:"Summ mal!",short:"Summ mal!",color:"#f08c00",group:"Spielarten",qs:[
{p:100,t:"act",m:"hum",q:"Ode an die Freude („Freude, schöner Götterfunken“)",i:"Die Hymne der Europäischen Union, von Ludwig van Beethoven.",h:"Die Hymne eines Staatenbunds."},
{p:100,t:"act",m:"hum",q:"Money, Money, Money (ABBA)",i:"Passend zum Thema: Ohne Moos nix los, auch nicht in der Rente.",h:"Es geht um Geld, Englisch, 70er-Jahre."},
{p:200,t:"act",m:"hum",q:"Mit 66 Jahren (Udo Jürgens)",i:"„Mit 66 Jahren, da fängt das Leben an …“ Nach heutigem Recht wäre man da noch nicht mal in Rente.",h:"Ein Schlager über das Alter, Zahl im Titel."},
{p:200,t:"act",m:"hum",q:"Die deutsche Nationalhymne („Einigkeit und Recht und Freiheit“)",i:"Gesungen wird nur die dritte Strophe des Deutschlandlieds. Die Melodie stammt von Joseph Haydn.",h:"Läuft vor jedem Länderspiel."},
{p:300,t:"act",m:"hum",q:"Tage wie diese (Die Toten Hosen)",i:"Politik-Fakt: Die CDU-Spitze sang das Lied auf der Wahlparty 2013. Die Band war davon wenig begeistert.",h:"Deutscher Punkrock, wird gern bei Partys gegrölt."},
{p:300,t:"act",m:"hum",q:"Wind of Change (Scorpions)",i:"Das Lied gilt als Soundtrack zum Ende des Kalten Krieges und zum Mauerfall.",h:"Erst wird gepfiffen, dann gesungen. Wende-Zeit."}]},
{id:"panto",name:"Pantomime",short:"Pantomime",color:"#d6336c",group:"Spielarten",qs:[
{p:100,t:"act",m:"panto",q:"Wählen gehen (Stimmzettel ankreuzen und in die Wahlurne werfen)",h:"Wahlkabine, Kreuz, Urne."},
{p:100,t:"act",m:"panto",q:"Ein Sparschwein füttern",h:"Klein, rosa, hat einen Schlitz."},
{p:200,t:"act",m:"panto",q:"Die erste Lohnabrechnung öffnen und über die Abzüge erschrecken",h:"Brief, lesen, Schock."},
{p:200,t:"act",m:"panto",q:"Demonstration für höhere Renten",h:"Schild hochhalten, rufen, laufen."},
{p:300,t:"act",m:"panto",q:"Eine Rede im Bundestag halten, während Abgeordnete dazwischenrufen",h:"Pult, Rede, Zwischenrufe."},
{p:300,t:"act",m:"panto",q:"Generationenvertrag: Junge tragen die Alten",i:"Schwierig! Wer das schafft, hat das Umlageverfahren verstanden.",h:"Mehrere Personen, jung und alt."}]},
{id:"anders",name:"Sag's anders!",short:"Sag's anders!",color:"#5c7cfa",group:"Spielarten",qs:[
{p:100,t:"act",m:"tabu",q:"Rente",f:["alt","Geld","Arbeit","Ruhestand"],h:""},
{p:100,t:"act",m:"tabu",q:"Wahl",f:["wählen","Stimme","Kreuz","Partei"],h:""},
{p:200,t:"act",m:"tabu",q:"Lohnabrechnung",f:["Lohn","Gehalt","Zettel","Brutto","Netto"],h:""},
{p:200,t:"act",m:"tabu",q:"Bundestag",f:["Berlin","Parlament","Abgeordnete","Gesetz"],h:""},
{p:300,t:"act",m:"tabu",q:"Generationenvertrag",f:["jung","alt","Rente","zahlen","Vertrag"],h:""},
{p:300,t:"act",m:"tabu",q:"Sozialstaat",f:["sozial","Staat","helfen","arm","Versicherung"],h:""}]},
{id:"call",name:"Call & Response",short:"Call & Response",color:"#ae3ec9",group:"Spielarten",qs:[
{p:100,t:"call",q:"„Die Würde des Menschen ist …“",a:"„… unantastbar.“",i:"Artikel 1 des Grundgesetzes, der wichtigste Satz der Verfassung.",h:"Man darf sie nicht antasten."},
{p:100,t:"call",q:"„Einigkeit und Recht und …“",a:"„… Freiheit.“",i:"Anfang der deutschen Nationalhymne.",h:"Ein Grundwert, für den Menschen auf die Straße gehen."},
{p:200,t:"call",q:"„Denn eins ist sicher: …“",a:"„… die Rente!“",i:"Arbeitsminister Norbert Blüm 1986 auf Plakaten. Der Satz wird bis heute zitiert, oft ironisch.",h:"Passt genau zu eurem Projekt."},
{p:200,t:"call",q:"Montagsdemonstrationen 1989: „Wir sind …“",a:"„… das Volk!“",i:"Mit diesem Ruf demonstrierten Menschen in der DDR für Freiheit. Wenige Wochen später fiel die Mauer.",h:"Leipzig, 1989."},
{p:300,t:"call",q:"Angela Merkel, 2015: „Wir schaffen …“",a:"„… das!“",i:"Gesagt im Sommer 2015, als sehr viele Geflüchtete nach Deutschland kamen. Der Satz wurde heftig diskutiert.",h:"Kurz und zuversichtlich."},
{p:300,t:"call",q:"Willy Brandt, 1969: „Wir wollen mehr Demokratie …“",a:"„… wagen.“",i:"Aus Brandts erster Regierungserklärung als Bundeskanzler.",h:"Es braucht Mut."}]},
{id:"tages",name:"Frage des Tages",short:"Frage des Tages",color:"#74b816",group:"Spielarten",qs:[
{p:100,t:"wyr",s:"Tierisch & Absurd",q:"Würdest du lieber gegen 100 entengroße Pferde kämpfen oder gegen 1 pferdegroße Ente?",c:["100 entengroße Pferde","1 pferdegroße Ente"]},
{p:100,t:"wyr",s:"Tierisch & Absurd",q:"Würdest du für den Rest deines Lebens lieber wie ein Pinguin watscheln oder wie ein Känguru hüpfen?",c:["Wie ein Pinguin watscheln","Wie ein Känguru hüpfen"]},
{p:100,t:"wyr",s:"Tierisch & Absurd",q:"Hättest du lieber einen zahmen Waschbären als Mitbewohner oder einen sprechenden Papagei, der dich ständig beleidigt?",c:["Zahmer Waschbär","Frecher Papagei"]},
{p:100,t:"wyr",s:"Tierisch & Weihnachtlich",q:"Hättest du lieber ein Rentier als Haustier oder einen Pinguin, der in deiner Badewanne wohnt?",c:["Rentier","Pinguin in der Badewanne"]},
{p:200,t:"wyr",s:"Superkräfte & Quatsch",q:"Würdest du lieber Gedanken lesen können (aber nie abschalten) oder unsichtbar sein (aber nur, wenn niemand hinschaut)?",c:["Gedanken lesen","Unsichtbar sein"]},
{p:200,t:"wyr",s:"Superkräfte & Quatsch",q:"Würdest du lieber mit Tieren sprechen können oder alle Sprachen der Welt fließend beherrschen?",c:["Mit Tieren sprechen","Alle Sprachen sprechen"]},
{p:200,t:"wyr",s:"Superkräfte & Quatsch",q:"Würdest du lieber nie wieder schlafen müssen oder nie wieder essen müssen?",c:["Nie wieder schlafen","Nie wieder essen"]},
{p:200,t:"wyr",s:"Weihnachten",q:"Würdest du zu Weihnachten lieber Geld bekommen oder ein Überraschungsgeschenk?",c:["Geld","Überraschungsgeschenk"]},
{p:300,t:"wyr",s:"Alltag & Dilemmas",q:"Würdest du lieber für immer nasse Socken tragen oder immer einen kleinen Stein im Schuh haben?",c:["Nasse Socken","Stein im Schuh"]},
{p:300,t:"wyr",s:"Alltag & Dilemmas",q:"Würdest du lieber jedes Lied mitsingen müssen, das du hörst, oder zu jedem Beat tanzen müssen?",c:["Immer mitsingen","Immer tanzen"]},
{p:300,t:"wyr",s:"Alltag & Dilemmas",q:"Hättest du lieber keinen Geschmackssinn mehr oder keinen Geruchssinn mehr?",c:["Kein Geschmack","Kein Geruch"]},
{p:300,t:"wyr",s:"Weihnachten",q:"Ein richtig schlechtes Weihnachtsgeschenk: Würdest du es lieber behalten und lächeln oder umtauschen?",c:["Behalten und lächeln","Umtauschen"],i:"Verbraucher-Fakt: Im Laden gekaufte, einwandfreie Ware darf man nicht automatisch umtauschen. Wenn der Laden es trotzdem erlaubt, ist das Kulanz."}]},
{id:"wyr",name:"Würdest du lieber …?",short:"Würdest du lieber?",color:"#2f9e44",group:"Spielarten",qs:[
{p:100,t:"wyr",q:"Würdest du lieber einen Tag Bundeskanzler:in sein oder einen Tag Schulleitung?",c:["Bundeskanzler:in","Schulleitung"],i:"Gesprächsimpuls: Was würdet ihr an diesem einen Tag als Erstes entscheiden?"},
{p:100,t:"wyr",q:"Würdest du lieber mit 63 in Rente gehen und dafür dauerhaft weniger Rente bekommen, oder mit 67 und mehr Rente?",c:["Mit 63, weniger Geld","Mit 67, mehr Geld"],i:"Wer früher geht, bekommt Abschläge: 0,3 % weniger Rente pro Monat, und zwar lebenslang. Vier Jahre früher heißt 14,4 % weniger."},
{p:200,t:"wyr",q:"Würdest du lieber heute 100 € bekommen oder in einem Jahr 150 €?",c:["Heute 100 €","In einem Jahr 150 €"],i:"Die meisten nehmen das Geld sofort, obwohl 50 % Plus in einem Jahr ein Traum wären. Genau deshalb fällt es Menschen so schwer, fürs Alter vorzusorgen."},
{p:200,t:"wyr",q:"Würdest du Heiligabend lieber mit der ganzen Familie und hitzigen Politik-Diskussionen verbringen oder allein mit Serien und Pizza?",c:["Familie mit Diskussion","Allein mit Serien"],i:"Gesprächsimpuls: Wie diskutiert man fair mit jemandem, der ganz anders denkt? Welche Regeln würdet ihr für den Weihnachtstisch aufstellen?"},
{p:300,t:"wyr",q:"Würdest du lieber in einem Land leben, in dem jede:r allein fürs Alter spart, oder in einem, in dem alle gemeinsam in eine Rentenkasse zahlen?",c:["Jede:r spart für sich","Alle zahlen gemeinsam"],i:"Das ist die Grundfrage Kapitaldeckung gegen Umlageverfahren. Die meisten Länder mischen beides, Deutschland auch: gesetzliche Rente plus Betriebsrente, private Vorsorge und künftig die Frühstart-Rente."},
{p:300,t:"wyr",q:"Würdest du lieber schon ab 16 bei der Bundestagswahl wählen dürfen oder soll es bei 18 bleiben?",c:["Ab 16","Bei 18 bleiben"],i:"Bei der Europawahl darf man seit 2024 ab 16 wählen, in einigen Bundesländern auch bei Landtagswahlen. In NRW ist das nur bei Kommunalwahlen so. Für den Bundestag gilt 18."}]},
{id:"politik",name:"Politik & Wahlen",short:"Politik & Wahlen",color:"#495057",group:"Politik",qs:[
{p:100,t:"mc",q:"Ab welchem Alter darf man in Deutschland bei der Europawahl wählen?",c:["14","16","18","21"],k:1,i:"Seit der Europawahl 2024 ab 16. Bei der Bundestagswahl erst ab 18.",h:"Jünger als bei der Bundestagswahl."},
{p:100,t:"mc",q:"Wie viele Bundesländer hat Deutschland?",c:["12","15","16","18"],k:2,i:"16, darunter die drei Stadtstaaten Berlin, Hamburg und Bremen.",h:"4 mal 4."},
{p:200,t:"mc",q:"Wie viele Abgeordnete hat der Bundestag seit der Wahlrechtsreform (Wahl 2025)?",c:["598","630","709","736"],k:1,i:"Fest 630 Sitze. Vorher war der Bundestag durch Überhang- und Ausgleichsmandate auf 736 angewachsen.",h:"Etwas über 600."},
{p:200,t:"mc",q:"Welche Stimme entscheidet über die Sitzverteilung der Parteien im Bundestag?",c:["Die Erststimme","Die Zweitstimme","Beide gleich","Die Stimme des Bundesrats"],k:1,i:"Die Zweitstimme. Mit der Erststimme wählt man eine Person im Wahlkreis.",h:"Nicht die erste."},
{p:300,t:"mc",q:"Wer wählt den Bundeskanzler oder die Bundeskanzlerin?",c:["Das Volk direkt","Der Bundestag","Der Bundesrat","Die Bundesversammlung"],k:1,i:"Der Bundestag wählt auf Vorschlag des Bundespräsidenten. Die Bundesversammlung wählt den Bundespräsidenten.",h:"Die Abgeordneten in Berlin."},
{p:300,t:"open",q:"Was ist die Fünf-Prozent-Hürde?",a:"Eine Partei kommt nur in den Bundestag, wenn sie mindestens 5 % der Zweitstimmen bekommt (Ausnahme: mindestens 3 Direktmandate).",i:"Sie soll eine Zersplitterung des Parlaments verhindern, wie in der Weimarer Republik.",h:"Ein Mindestanteil an Stimmen."}]},
{id:"fake",name:"Fake oder Fakt?",short:"Fake oder Fakt?",color:"#c92a2a",group:"Politik",qs:[
{p:100,t:"mc",q:"„Wer nicht wählen geht, dessen Stimme geht automatisch an die stärkste Partei.“",c:["Fakt","Fake"],k:1,i:"Fake. Nichtwählen zählt für niemanden, macht aber die Stimmen der anderen relativ wichtiger.",h:"Wohin soll eine Stimme gehen, die nie abgegeben wurde?"},
{p:100,t:"mc",q:"„In Deutschland gibt es keine Wahlpflicht.“",c:["Fakt","Fake"],k:0,i:"Fakt. Wählen ist ein Recht, keine Pflicht.",h:"Niemand bekommt ein Bußgeld fürs Nichtwählen."},
{p:200,t:"mc",q:"„In Belgien gibt es bei nationalen Wahlen eine Wahlpflicht.“",c:["Fakt","Fake"],k:0,i:"Fakt. Auch Australien und Luxemburg haben eine Wahlpflicht.",h:"Unser Nachbarland macht's anders."},
{p:200,t:"mc",q:"„Ungültige Stimmzettel werden der Partei mit den meisten Stimmen zugerechnet.“",c:["Fakt","Fake"],k:1,i:"Fake. Ungültige Stimmen zählen zur Wahlbeteiligung, aber für keine Partei.",h:"Ungültig heißt ungültig."},
{p:300,t:"mc",q:"„Der Bundespräsident wird direkt vom Volk gewählt.“",c:["Fakt","Fake"],k:1,i:"Fake. Die Bundesversammlung wählt ihn: alle Bundestagsabgeordneten plus gleich viele Vertreter:innen der Länder.",h:"Dafür gibt es eine besondere Versammlung."},
{p:300,t:"mc",q:"„Ein Gesetz gilt, sobald der Bundestag es beschlossen hat.“",c:["Fakt","Fake"],k:1,i:"Fake. Danach ist der Bundesrat dran, der Bundespräsident unterschreibt, und erst nach der Verkündung im Bundesgesetzblatt gilt es.",h:"Es gibt noch weitere Stationen."}]},
{id:"geld",name:"Geld & Alltag",short:"Geld & Alltag",color:"#087f5b",group:"Rente",qs:[
{p:100,t:"open",q:"Was ist der Unterschied zwischen Brutto und Netto?",a:"Brutto ist der Lohn vor allen Abzügen, Netto das, was nach Steuern und Sozialabgaben aufs Konto kommt.",i:"Bei einem Durchschnittslohn bleiben grob zwei Drittel netto übrig.",h:"Eines kommt wirklich aufs Konto."},
{p:100,t:"mc",q:"Wie hoch ist der gesetzliche Mindestlohn seit 1. Januar 2026?",c:["12,82 €","13,90 €","14,60 €","15,00 €"],k:1,i:"13,90 € pro Stunde. Ab 2027 sind es 14,60 €.",h:"Knapp unter 14 €."},
{p:200,t:"mc",q:"Wie heißt ein Job, bei dem man 2026 bis zu 603 € im Monat verdienen darf, ohne selbst Steuern und die meisten Abgaben zu zahlen?",c:["Midijob","Minijob","Ehrenamt","Praktikum"],k:1,i:"Der Minijob. Die Grenze steigt mit dem Mindestlohn.",h:"Klein, aber fein."},
{p:200,t:"open",q:"Auf der Lohnabrechnung stehen Kürzel wie KV, RV, AV und PV. Wofür stehen sie?",a:"Kranken-, Renten-, Arbeitslosen- und Pflegeversicherung",i:"Das sind vier der fünf Sozialversicherungen. Die Unfallversicherung zahlt der Arbeitgeber allein, sie taucht deshalb nicht auf.",h:"Alles Versicherungen."},
{p:300,t:"open",q:"Was bedeutet Inflation, und was macht sie mit euren Ersparnissen?",a:"Die Preise steigen allgemein. Für dasselbe Geld bekommt man weniger, das Ersparte verliert an Kaufkraft.",i:"Deshalb steigen auch die Renten jedes Jahr, sonst würden Rentner:innen ärmer.",h:"Alles wird teurer."},
{p:300,t:"est",q:"Ihr legt 1.000 € für 2 Jahre zu 5 % Zinsen an, und die Zinsen werden mitverzinst. Wie viel habt ihr am Ende?",a:"1.102,50 €",i:"Das ist der Zinseszins-Effekt: Im zweiten Jahr gibt es auch Zinsen auf die Zinsen. Je früher man spart, desto stärker wirkt er.",h:"Etwas mehr als 1.100 €."}]}
];

const PRESETS = [
 {name:"Klasse 10 · Rente (Sprint 1)",ids:["abc","schaetz","wahr","damals","sozial","summ","panto","anders","call","wyr","tages"]},
 {name:"Nur Quizfragen Rente",ids:["abc","schaetz","wahr","damals","sozial"]},
 {name:"Politik allgemein",ids:["politik","fake","sozial","call","panto","anders","wyr","tages"]},
 {name:"Nur Spaß: Spielarten & Frage des Tages",ids:["summ","panto","anders","call","tages"]},
 {name:"Alles",ids:null}
];

const SPECIALS = [
 {id:"luecke",name:"Rentenlücke!",color:"#212529",text:"Ohne Vorsorge wird's eng: Ihr verliert die Hälfte eurer Punkte. Das nächste Team ist dran."},
 {id:"doppelt",name:"Doppelte Punkte",color:"#f59f00",text:"Die nächste Frage zählt doppelt! Dreht gleich noch einmal."},
 {id:"joker",name:"Joker",color:"#20c997",text:"Ihr bekommt einen Tipp-Joker. Einsetzen könnt ihr ihn bei jeder Frage. Dreht gleich noch einmal."},
 {id:"umverteilung",name:"Generationenvertrag",color:"#7048e8",text:"Solidarität! Das führende Team gibt 100 Punkte an das Team mit den wenigsten Punkten ab. Danach ist das nächste Team dran."},
 {id:"wunsch",name:"Wunschkategorie",color:"#e64980",text:"Ihr dürft euch eine Kategorie aussuchen."}
];

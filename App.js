import React, { useState, useMemo, useRef, useEffect } from "react";

const GENRES = ["Tous genres","Hip-Hop / Urbain","Rock / Metal","Pop / Variété","Électronique","Jazz / Soul","Classique / Orchestral","Monde / Latin","Flamenco","Cinéma / TV"];
const STUDIO_TYPES = ["Enregistrement","Composition","Les deux"];
const PRICES = ["€","€€","€€€","€€€€"];
const PRICE_LABELS = {"€":"Budget","€€":"Accessible","€€€":"Premium","€€€€":"Prestige"};
const LABEL_COLORS = {pro:{bg:"#E6F1FB",color:"#0C447C"},home:{bg:"#EAF3DE",color:"#27500A"}};
const ADMIN_PASSWORD = "admin2024";
const pc = p=>({
  "€":"#3B6D11","€€":"#185FA5","€€€":"#BA7517","€€€€":"#993556"
}[p]||"#888");

async function geocode(address, city, country){
  const q = [address,city,country].filter(Boolean).join(", ");
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1`,{headers:{"Accept-Language":"fr"}});
    const d = await r.json();
    if(d&&d[0]) return [parseFloat(d[0].lat),parseFloat(d[0].lon)];
  } catch(e){}
  try {
    const r2 = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city+", "+country)}&format=json&limit=1`);
    const d2 = await r2.json();
    if(d2&&d2[0]) return [parseFloat(d2[0].lat),parseFloat(d2[0].lon)];
  } catch(e){}
  return null;
}

const COORDS = {
  1:[48.855,2.377], 2:[48.870,2.362], 3:[48.853,2.381], 4:[48.827,2.216],
  5:[48.876,2.349], 6:[48.883,2.332], 7:[48.861,2.358], 8:[48.866,2.341],
  9:[48.849,2.339], 10:[48.871,2.355], 11:[48.858,2.369], 12:[48.861,2.350],
  13:[45.748,4.843], 14:[45.756,4.831], 15:[45.762,4.850],
  16:[43.294,5.374], 17:[43.302,5.361],
  18:[44.841,-0.573], 19:[44.849,-0.591],
  20:[47.214,-1.548], 21:[47.222,-1.561],
  22:[43.601,1.441], 23:[43.614,1.453],
  24:[48.578,7.748], 25:[43.705,7.268], 26:[48.112,-1.681], 27:[50.631,3.062],
  28:[43.608,3.879], 29:[45.188,5.724], 30:[49.183,-0.370],
  31:[47.322,5.041], 32:[49.119,6.176], 33:[47.472,-0.551],
  34:[42.698,2.895], 35:[48.390,-4.486], 36:[43.949,4.806],
  37:[40.419,-3.694], 38:[40.423,-3.712], 39:[40.413,-3.701], 40:[40.427,-3.688],
  41:[41.381,2.169], 42:[41.396,2.182], 43:[41.388,2.175], 44:[41.403,2.191],
  45:[37.388,-5.989], 46:[37.395,-5.977],
  47:[39.474,-0.371], 48:[43.261,-2.931],
  49:[36.719,-4.418], 50:[37.181,-3.601],
  51:[41.652,-0.883], 52:[43.318,-1.981],
  53:[37.884,-4.779], 54:[38.345,-0.490],
  55:[39.569,2.650], 56:[38.907,1.432],
  57:[42.812,-1.645], 58:[43.462,-3.810],
};

const S = (id,name,city,country,type,label,leg,genres,gear,price,web,phone,email,addr,gRat,gRev,desc) => ({
  id,name,city,country,studioType:type,label,legendary:leg,genres,
  gear:typeof gear==="object"&&!Array.isArray(gear)?gear:{autre:Array.isArray(gear)?gear:gear.split(",").map(s=>s.trim())},
  priceRange:price,website:web,phone,email,address:addr,
  googleRating:gRat,googleReviews:gRev,images:[],description:desc,reviews:[],
  coords:COORDS[id]||null
});

const STUDIOS = [
  // ── Paris ──
  S(1,"Studio Ferber","Paris","France","Enregistrement","pro",true,
    ["Rock / Metal","Pop / Variété","Jazz / Soul","Classique / Orchestral"],
    {consoles:["SSL 9000J"],daw:["Pro Tools HDX"],micros:["Neumann U87","AKG C414","Telefunken U47"],outboard:["Neve 1073","API 512c","Distressor"],monitoring:["Genelec 1032","Yamaha NS10"],instruments:["Steinway D","Hammond B3","Fender Rhodes"]},
    "€€€€","https://studioferber.com","+33 1 43 70 99 04","contact@studioferber.com","4 Passage Turquetil, 75011 Paris",4.8,127,
    "Légendaire studio parisien fondé en 1967. A accueilli Gainsbourg, Souchon, Goldman."),
  S(2,"Studio Gang","Paris","France","Enregistrement","pro",false,
    ["Hip-Hop / Urbain","Monde / Latin"],
    {consoles:["SSL G+"],daw:["Pro Tools HDX"],micros:["Neumann U87","Shure SM7B"],outboard:["Neve 1073","1176 LN"],monitoring:["Yamaha NS10","Adam S3H"],instruments:["Korg Triton","Roland TR-808"]},
    "€€€","https://studiogang.fr","+33 1 42 08 11 11","booking@studiogang.fr","12 Rue Grange aux Belles, 75010 Paris",4.6,89,
    "Incontournable du rap français. Références : Booba, Nekfeu, SCH, PLK."),
  S(3,"Studio Motorbass","Paris","France","Composition","pro",true,
    ["Électronique","Hip-Hop / Urbain","Pop / Variété"],
    {consoles:["Neve 8078"],daw:["Pro Tools HDX","Ableton Live"],micros:["Neumann U87","Coles 4038"],outboard:["Neve 1073","Eventide H3000"],monitoring:["Focal Twin6 BE","Yamaha NS10"],instruments:["Moog Minimoog","Juno-106","DX7","Rhodes Mk1"]},
    "€€€","https://studiomotorbass.com","+33 1 42 78 55 10","info@studiomotorbass.com","8 Rue Léon Frot, 75011 Paris",4.9,203,
    "Fondé par Étienne de Crécy et Philippe Zdar. Berceau de la French Touch. Air, Daft Punk, Cassius."),
  S(4,"Studio Guillaume Tell","Paris","France","Enregistrement","pro",true,
    ["Classique / Orchestral","Jazz / Soul","Cinéma / TV","Pop / Variété"],
    {consoles:["SSL 9000","Neve 8078"],daw:["Pro Tools HDX"],micros:["Neumann M50","Schoeps MK4","AKG C12"],outboard:["Neve 1073","Fairchild 670","EMT 140"],monitoring:["ATC SCM50","Genelec 1032"],instruments:["Steinway D","Bösendorfer 280","Celesta","Marimba"]},
    "€€€€","https://studioguillaumetell.com","+33 1 46 22 05 42","reservation@studioguillaumetell.com","6 Rue de Mareil, 92210 Saint-Cloud",4.9,156,
    "Construit en 1929, ancienne salle de cinéma transformée en studio mythique. Salle orchestrale de 500m²."),
  S(5,"Studio ICP","Paris","France","Les deux","pro",false,
    ["Pop / Variété","Rock / Metal","Électronique","Cinéma / TV"],
    {consoles:["SSL 4000E"],daw:["Pro Tools HDX"],micros:["Neumann U87","Sennheiser MKH 416"],outboard:["Neve 1073","LA-2A","DBX 160"],monitoring:["Genelec 8050","Yamaha NS10"],instruments:["Yamaha C7","Roland Juno-60"]},
    "€€€","https://studioicp.com","+33 1 43 57 67 73","icp@studioicp.com","103 Rue la Fayette, 75010 Paris",4.5,74,
    "3 salles haut de gamme. Spécialisé production musicale et bandes originales."),
  S(6,"Studio Acousti","Paris","France","Enregistrement","pro",false,
    ["Pop / Variété","Jazz / Soul"],
    {consoles:["Neve 8078"],daw:["Pro Tools"],micros:["Neumann U87","AKG C12"],outboard:["Neve 1073","LA-2A"],monitoring:["Yamaha NS10","Focal SM9"],instruments:["Yamaha C7","Rhodes"]},
    "€€€","https://studioacousti.com","+33 1 46 06 09 17","contact@studioacousti.com","31 Rue Lepic, 75018 Paris",4.5,62,
    "Console Neve vintage, acoustique soignée. Très prisé pour les enregistrements voix."),
  S(7,"Studio Pigalle","Paris","France","Les deux","pro",false,
    ["Pop / Variété","Électronique","Jazz / Soul"],
    {consoles:["SSL AWS 924"],daw:["Pro Tools HDX"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073","Avalon 737"],monitoring:["Genelec 8050","Yamaha NS10"],instruments:["Rhodes Mk2","Korg M1"]},
    "€€€","https://studiopigalle.com","+33 1 48 78 14 14","contact@studiopigalle.com","14 Rue Houdon, 75018 Paris",4.4,55,
    "2 salles high-end dans le quartier historique de la musique parisienne."),
  S(8,"Studio de la Seine","Paris","France","Enregistrement","pro",false,
    ["Classique / Orchestral","Jazz / Soul","Cinéma / TV"],
    {consoles:["Neve 8078"],daw:["Pro Tools HDX"],micros:["Neumann M50","Schoeps MK4"],outboard:["EMT 140","Fairchild 670"],monitoring:["ATC SCM50"],instruments:["Steinway D","Celesta"]},
    "€€€€","https://studiodelaseine.fr","+33 1 45 75 22 10","contact@studiodelaseine.fr","3 Quai Malaquais, 75006 Paris",4.7,88,
    "Grande salle orchestrale, capacité 80 musiciens. Musiques de films et classique."),
  S(9,"Studio Recall","Paris","France","Les deux","pro",false,
    ["Hip-Hop / Urbain","Électronique"],
    {consoles:["SSL SiX"],daw:["Pro Tools HDX","Ableton"],micros:["Neumann U87","Shure SM7B"],outboard:["UA Apollo","Focusrite RedNet"],monitoring:["Adam S3H","Yamaha NS10"],instruments:[]},
    "€€","https://studiorecall.fr","+33 6 12 34 56 78","contact@studiorecall.fr","22 Rue de la Fontaine au Roi, 75011 Paris",4.2,33,
    "Studio moderne pour productions urbaines et électroniques. Tarifs compétitifs."),
  S(10,"Studio Labomatic","Paris","France","Composition","pro",false,
    ["Électronique","Cinéma / TV"],
    {consoles:["Neve 8078"],daw:["Pro Tools HDX","Ableton"],micros:["Neumann U87"],outboard:["Moog Modular","Buchla"],monitoring:["Focal Twin6 BE"],instruments:["Moog Modular","Buchla 200e","Roland System 100"]},
    "€€€","https://studiolabomatic.com","+33 1 40 36 01 55","info@studiolabomatic.com","19 Rue Oberkampf, 75011 Paris",4.6,47,
    "Studio expérimental de référence. Synthés modulaires rares, musiques électroniques."),
  S(11,"Studio Black Box","Paris","France","Enregistrement","pro",false,
    ["Hip-Hop / Urbain","Électronique"],
    {consoles:["SSL AWS"],daw:["Pro Tools HDX"],micros:["Neumann U87","Shure SM7B"],outboard:["Neve 1073","UA 1176"],monitoring:["Adam S3H","Yamaha NS10"],instruments:["Korg Triton"]},
    "€€","https://studioblackbox.fr","+33 7 68 45 12 30","contact@studioblackbox.fr","15 Rue de la Roquette, 75011 Paris",4.3,41,
    "Studio urbain au cœur de Paris. Location à l'heure et au jour."),
  S(12,"Studio Séquenza","Paris","France","Enregistrement","pro",false,
    ["Classique / Orchestral","Jazz / Soul","Monde / Latin"],
    {consoles:["Neve 8078"],daw:["Pro Tools HDX"],micros:["Neumann M49","Schoeps MK4"],outboard:["Fairchild 670","EMT 250"],monitoring:["ATC SCM25A"],instruments:["Steinway D","Fazioli F228"]},
    "€€€€","https://studiosequenza.fr","+33 1 47 00 22 80","contact@studiosequenza.fr","8 Rue du Cherche-Midi, 75006 Paris",4.8,71,
    "Acoustique de salle de concert. Microphones de collection, enregistrements acoustiques exigeants."),
  // ── Lyon ──
  S(13,"Studio Bleu","Lyon","France","Enregistrement","pro",false,
    ["Rock / Metal","Pop / Variété"],
    {consoles:["SSL 4000G"],daw:["Pro Tools"],micros:["Neumann U87","Shure SM57"],outboard:["Neve 1073","Distressor"],monitoring:["Focal Trio11 BE","Yamaha NS10"],instruments:["Yamaha C7","Hammond B3","Ludwig kit"]},
    "€€€","https://studiobleu-lyon.com","+33 4 72 33 10 40","booking@studiobleu-lyon.com","22 Rue Pasteur, 69007 Lyon",4.6,48,
    "Principal studio pro de Lyon. SSL légendaire, live room pour batterie réelle."),
  S(14,"Studio Grand Angle","Lyon","France","Les deux","pro",false,
    ["Hip-Hop / Urbain","Électronique","Monde / Latin"],
    {consoles:["SSL SiX"],daw:["Pro Tools HDX"],micros:["Neumann U87","Shure SM7B"],outboard:["Neve 1073","UA Apollo"],monitoring:["Adam S3H"],instruments:["Korg Triton"]},
    "€€","https://studiograndangle.fr","+33 4 78 58 77 30","contact@studiograndangle.fr","5 Rue Mercière, 69002 Lyon",4.4,29,
    "Studio indépendant lyonnais orienté musiques actuelles. Mix et mastering sur place."),
  S(15,"Studio Bixby","Lyon","France","Enregistrement","pro",false,
    ["Rock / Metal","Pop / Variété"],
    {consoles:["SSL SiX"],daw:["Pro Tools"],micros:["Neumann U87","AKG C414"],outboard:["UA Apollo"],monitoring:["Genelec 8050"],instruments:["Fender Jazz","Ludwig kit"]},
    "€€","https://studiobixby.fr","+33 4 72 60 88 40","info@studiobixby.fr","14 Quai Saint-Antoine, 69002 Lyon",4.3,22,
    "Studio cosy bien équipé. Équipe de producteurs disponibles à la demande."),
  // ── Marseille ──
  S(16,"Studio One Marseille","Marseille","France","Enregistrement","pro",false,
    ["Hip-Hop / Urbain","Monde / Latin"],
    {consoles:["SSL G+"],daw:["Pro Tools HDX"],micros:["Neumann U87","Shure SM7B"],outboard:["Neve 1073","1176 LN"],monitoring:["Yamaha NS10","Adam S3H"],instruments:["Korg Triton","Roland TR-909"]},
    "€€€","https://studio-one-marseille.com","+33 4 91 54 32 10","contact@studio-one-marseille.com","14 Quai de Rive Neuve, 13007 Marseille",4.4,61,
    "Le studio de référence du Sud. Ouvert 24h/24 sur réservation."),
  S(17,"Studio Électra","Marseille","France","Les deux","pro",false,
    ["Électronique","Hip-Hop / Urbain"],
    {consoles:["SSL SiX"],daw:["Ableton Live","Pro Tools"],micros:["Neumann U87"],outboard:["UA Apollo"],monitoring:["Adam T7V"],instruments:["Roland TR-808","Korg Volca"]},
    "€€","https://studioelectra.fr","+33 6 23 45 67 89","electra@studioelectra.fr","6 Rue de la République, 13001 Marseille",4.2,35,
    "Studio hybride analogique/numérique. Idéal productions électroniques et urbaines."),
  // ── Bordeaux ──
  S(18,"Studio Médoquine","Bordeaux","France","Enregistrement","pro",false,
    ["Rock / Metal","Pop / Variété","Jazz / Soul"],
    {consoles:["SSL SiX"],daw:["Pro Tools HDX"],micros:["Neumann U87","Shure SM57"],outboard:["Neve 1073"],monitoring:["Focal Trio11"],instruments:["Yamaha C7","Hammond B3"]},
    "€€","https://studiomedoquine.fr","+33 5 57 26 89 40","booking@studiomedoquine.fr","1 Cours du Médoc, 33300 Bordeaux",4.4,31,
    "Studio professionnel bordelais depuis 2005. Ingénieurs du son expérimentés."),
  S(19,"Studio Chartrons","Bordeaux","France","Les deux","pro",false,
    ["Hip-Hop / Urbain","Pop / Variété","Électronique"],
    {consoles:["SSL SiX"],daw:["Pro Tools","Ableton"],micros:["Neumann U87"],outboard:["UA Apollo"],monitoring:["Yamaha HS8"],instruments:[]},
    "€","https://studiochartrons.com","+33 6 78 90 12 34","contact@studiochartrons.com","42 Rue Notre Dame, 33300 Bordeaux",4.1,18,
    "Studio accessible dans le quartier des Chartrons. Idéal pour artistes en développement."),
  // ── Nantes ──
  S(20,"Studio Artefact","Nantes","France","Enregistrement","pro",false,
    ["Rock / Metal","Électronique","Pop / Variété"],
    {consoles:["SSL AWS 900"],daw:["Pro Tools HDX"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073"],monitoring:["Genelec 1032"],instruments:["Steinway B","Ludwig kit"]},
    "€€€","https://studio-artefact.com","+33 2 40 74 23 18","artefact@studio-artefact.com","6 Rue des Olivettes, 44000 Nantes",4.5,39,
    "Studio phare de la scène nantaise. Grandes salles, live room lumineuse."),
  S(21,"Studio Trempolino","Nantes","France","Les deux","pro",false,
    ["Monde / Latin","Jazz / Soul","Pop / Variété"],
    {consoles:["SSL SiX"],daw:["Pro Tools HDX"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073"],monitoring:["Focal Twin6"],instruments:["Rhodes","Djembé"]},
    "€€","https://trempolino.asso.fr","+33 2 40 46 66 33","studio@trempolino.asso.fr","11 Rue de la Distillerie, 44200 Nantes",4.3,27,
    "Studio associatif professionnel. Tarifs accessibles, soutien aux artistes émergents."),
  // ── Toulouse ──
  S(22,"Studio Octopus","Toulouse","France","Enregistrement","pro",false,
    ["Rock / Metal","Pop / Variété","Jazz / Soul"],
    {consoles:["SSL 4000E"],daw:["Pro Tools"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073"],monitoring:["Yamaha NS10"],instruments:["Yamaha C7","Ludwig kit"]},
    "€€€","https://studiooctopus.fr","+33 5 61 25 44 30","octopus@studiooctopus.fr","8 Rue Rivals, 31000 Toulouse",4.5,36,
    "Acoustique remarquable. Spécialisé enregistrements live et acoustique naturelle."),
  S(23,"Studio 440","Toulouse","France","Les deux","pro",false,
    ["Électronique","Hip-Hop / Urbain"],
    {consoles:["SSL SiX"],daw:["Pro Tools HDX","Ableton"],micros:["Neumann U87"],outboard:["UA Apollo"],monitoring:["Adam S3H"],instruments:["Roland TR-808","Korg Triton"]},
    "€€","https://studio440toulouse.fr","+33 5 34 31 20 10","contact@studio440toulouse.fr","17 Rue de Metz, 31000 Toulouse",4.2,24,
    "Studio urbain moderne à Toulouse. Productions pour artistes locaux et nationaux."),
  // ── Autres villes France ──
  S(24,"Studio Archi","Strasbourg","France","Les deux","pro",false,
    ["Pop / Variété","Rock / Metal","Jazz / Soul","Classique / Orchestral"],
    {consoles:["SSL SiX"],daw:["Pro Tools HDX"],micros:["Neumann U87","Schoeps MK4"],outboard:["Neve 1073"],monitoring:["ATC SCM25A"],instruments:["Steinway B"]},
    "€€","https://studioarchi.fr","+33 3 88 23 54 70","archi@studioarchi.fr","4 Rue du Vieux Marché aux Grains, 67000 Strasbourg",4.4,28,
    "Studio alsacien haut de gamme. Acoustique remarquable, équipe bilingue FR/DE."),
  S(25,"Studio Riviera","Nice","France","Les deux","pro",false,
    ["Pop / Variété","Électronique","Jazz / Soul","Monde / Latin"],
    {consoles:["SSL AWS 900"],daw:["Pro Tools HDX"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073"],monitoring:["Focal Trio11"],instruments:["Rhodes","Roland Juno-106"]},
    "€€€","https://studioriviera.fr","+33 4 93 80 11 22","riviera@studioriviera.fr","3 Promenade des Anglais, 06000 Nice",4.6,44,
    "Studio de la Côte d'Azur. Fréquenté par artistes internationaux en tournée."),
  S(26,"Studio Diapason","Rennes","France","Enregistrement","pro",false,
    ["Rock / Metal","Électronique","Pop / Variété"],
    {consoles:["SSL SiX"],daw:["Pro Tools"],micros:["Neumann U87","Shure SM57"],outboard:["Neve 1073","UA Apollo"],monitoring:["Yamaha HS8"],instruments:["Gibson Les Paul","Ludwig kit"]},
    "€€","https://studiodiapason35.fr","+33 2 99 36 44 10","diapason@studiodiapason35.fr","10 Rue Saint-Melaine, 35000 Rennes",4.3,21,
    "Studio de référence breton. Scène locale très active, nombreuses productions indépendantes."),
  S(27,"Studio Mélodie","Lille","France","Enregistrement","pro",false,
    ["Pop / Variété","Rock / Metal","Hip-Hop / Urbain"],
    {consoles:["SSL SiX"],daw:["Pro Tools HDX"],micros:["Neumann U87","Shure SM7B"],outboard:["Neve 1073"],monitoring:["Focal Twin6 BE"],instruments:["Steinway B","Ludwig kit"]},
    "€€","https://studiomelodielille.fr","+33 3 20 54 77 20","melodie@studiomelodielille.fr","27 Rue Esquermoise, 59000 Lille",4.4,33,
    "Studio pro du Nord. Acoustique travaillée, production et réalisation artistique."),
  S(28,"Studio Son et Vision","Montpellier","France","Les deux","pro",false,
    ["Pop / Variété","Rock / Metal","Jazz / Soul","Électronique"],
    {consoles:["SSL SiX"],daw:["Pro Tools HDX"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073"],monitoring:["Genelec 8050"],instruments:["Rhodes"]},
    "€€","https://sonvision34.fr","+33 4 67 58 90 12","contact@sonvision34.fr","8 Place de la Comédie, 34000 Montpellier",4.3,26,
    "Studio pro du Languedoc. Ingénieur du son diplômé, production complète."),
  S(29,"Studio Isère Son","Grenoble","France","Enregistrement","pro",false,
    ["Rock / Metal","Pop / Variété","Électronique"],
    {consoles:["SSL SiX"],daw:["Pro Tools HDX"],micros:["Neumann U87","Shure SM57"],outboard:["Neve 1073","UA Apollo"],monitoring:["Focal Trio11"],instruments:["Ludwig kit","Fender Strat"]},
    "€€","https://isere-son.fr","+33 4 76 43 12 88","contact@isere-son.fr","15 Rue Condorcet, 38000 Grenoble",4.3,24,
    "Studio référence de l'Isère. Acoustique naturelle, live room spacieuse."),
  S(30,"Studio Normandie Sound","Caen","France","Les deux","pro",false,
    ["Rock / Metal","Pop / Variété","Hip-Hop / Urbain"],
    {consoles:["SSL SiX"],daw:["Pro Tools HDX"],micros:["Neumann U87","Shure SM7B"],outboard:["Neve 1073","1176 LN"],monitoring:["Focal Twin6"],instruments:["Ludwig kit","Fender Jazz"]},
    "€€","https://normandiesound.fr","+33 2 31 86 44 50","contact@normandiesound.fr","12 Rue Saint-Jean, 14000 Caen",4.3,22,
    "Principal studio de Normandie. Acoustique soignée, ingénieurs du son diplômés."),
  S(31,"Studio Bourgogne Son","Dijon","France","Enregistrement","pro",false,
    ["Jazz / Soul","Pop / Variété","Classique / Orchestral"],
    {consoles:["SSL SiX"],daw:["Pro Tools HDX"],micros:["Neumann U87","Schoeps MK4"],outboard:["Neve 1073"],monitoring:["ATC SCM25A"],instruments:["Steinway B","Rhodes"]},
    "€€","https://bourgogneson.fr","+33 3 80 30 45 60","contact@bourgogneson.fr","9 Rue de la Liberté, 21000 Dijon",4.4,20,
    "Studio bourguignon spécialisé jazz et classique. Acoustique naturelle, Steinway B."),
  S(32,"Studio Lorraine Beat","Metz","France","Les deux","pro",false,
    ["Hip-Hop / Urbain","Électronique","Pop / Variété"],
    {consoles:["SSL SiX"],daw:["Pro Tools","Ableton"],micros:["Neumann U87","Shure SM7B"],outboard:["UA Apollo"],monitoring:["Adam S3H"],instruments:["Korg Triton","Roland TR-808"]},
    "€","https://lorrainebeat.fr","+33 3 87 75 30 12","lorrainebeat@lorrainebeat.fr","14 Rue Serpenoise, 57000 Metz",4.1,16,
    "Studio urbain de l'Est. Tarifs accessibles, ouvert aux beatmakers et rappeurs."),
  S(33,"Studio Anjou Records","Angers","France","Enregistrement","pro",false,
    ["Rock / Metal","Pop / Variété","Monde / Latin"],
    {consoles:["SSL SiX"],daw:["Pro Tools"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073"],monitoring:["Focal Twin6"],instruments:["Martin D-28","Ludwig kit"]},
    "€€","https://anjourecords.fr","+33 2 41 87 55 30","anjou@anjourecords.fr","6 Rue Saint-Laud, 49100 Angers",4.3,17,
    "Studio angevin avec une forte identité folk et rock. Enregistrements live naturels."),
  S(34,"Studio Catalan Sound","Perpignan","France","Les deux","pro",false,
    ["Monde / Latin","Flamenco","Pop / Variété"],
    {consoles:["SSL SiX"],daw:["Pro Tools"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073"],monitoring:["Yamaha NS10"],instruments:["Guitare flamenco","Cajón"]},
    "€€","https://catalansound.fr","+33 4 68 34 55 20","catalan@catalansound.fr","7 Quai Vauban, 66000 Perpignan",4.3,21,
    "À la frontière franco-espagnole, studio bilingue spécialisé musiques catalanes et latines."),
  S(35,"Studio Penn ar Bed","Brest","France","Enregistrement","pro",false,
    ["Rock / Metal","Monde / Latin","Pop / Variété"],
    {consoles:["SSL SiX"],daw:["Pro Tools"],micros:["Neumann U87","Shure SM57"],outboard:["Neve 1073"],monitoring:["Focal Twin6"],instruments:["Bouzouki","Ludwig kit","Fender Strat"]},
    "€€","https://pennarbedstudio.fr","+33 2 98 44 22 10","pennarbed@pennarbed.fr","14 Rue de Siam, 29200 Brest",4.2,16,
    "Studio breton du bout du monde. Musiques celtiques et rock. Acoustique marine."),
  S(36,"Studio Mistral Son","Avignon","France","Les deux","pro",false,
    ["Monde / Latin","Jazz / Soul","Pop / Variété"],
    {consoles:["SSL SiX"],daw:["Pro Tools","Ableton"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073"],monitoring:["Genelec 8050"],instruments:["Rhodes","Guitare classique"]},
    "€€","https://mistralson.fr","+33 4 90 85 44 30","mistral@mistralson.fr","14 Rue de la République, 84000 Avignon",4.3,19,
    "Studio provençal en plein cœur du festival. Ambiance culturelle unique."),
  // ── Madrid ──
  S(37,"Estudios Cinearte","Madrid","Espagne","Les deux","pro",true,
    ["Pop / Variété","Rock / Metal","Flamenco","Cinéma / TV"],
    {consoles:["SSL 9000J","Neve 8078"],daw:["Pro Tools HDX","Nuendo"],micros:["Neumann M50","U87","Coles 4038"],outboard:["Neve 1073","Fairchild 670","SSL G Bus"],monitoring:["ATC SCM50","Genelec 1032"],instruments:["Steinway D","Guitare Ramirez","Piano flamenco"]},
    "€€€€","https://cinearte.es","+34 91 521 43 00","info@cinearte.es","Calle Velázquez 12, 28001 Madrid",4.8,184,
    "L'un des plus grands complexes d'Espagne. 5 salles, post-production cinéma. Référence nationale depuis 1975."),
  S(38,"Estudios Sonoland","Madrid","Espagne","Enregistrement","pro",false,
    ["Pop / Variété","Monde / Latin","Électronique"],
    {consoles:["SSL AWS 948"],daw:["Pro Tools HDX"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073","UA 1176"],monitoring:["ATC SCM50"],instruments:["Roland Juno-106","Rhodes"]},
    "€€€","https://sonoland.es","+34 91 579 33 12","sonoland@sonoland.es","Calle Bravo Murillo 120, 28020 Madrid",4.6,77,
    "Haut de gamme madrilène. Spécialisé pop latine et productions internationales."),
  S(39,"Estudio Uno Madrid","Madrid","Espagne","Enregistrement","pro",false,
    ["Hip-Hop / Urbain","Monde / Latin"],
    {consoles:["SSL SiX"],daw:["Pro Tools HDX"],micros:["Neumann U87","Shure SM7B"],outboard:["Neve 1073","UA Apollo"],monitoring:["Yamaha NS10"],instruments:["Korg Triton","Roland TR-808"]},
    "€€","https://estudiouno.es","+34 91 467 22 45","info@estudiouno.es","Calle de Atocha 45, 28012 Madrid",4.3,52,
    "Studio urbain au cœur de Madrid. Ouvert 7j/7."),
  S(40,"Estudios Fonogram","Madrid","Espagne","Enregistrement","pro",true,
    ["Pop / Variété","Jazz / Soul","Classique / Orchestral"],
    {consoles:["Neve 8078"],daw:["Pro Tools HDX"],micros:["Neumann M49","U87","Schoeps MK4"],outboard:["Neve 1073","Fairchild 670","EMT 250"],monitoring:["ATC SCM25A","Yamaha NS10"],instruments:["Steinway B","Fazioli F278","Vibraphone Musser"]},
    "€€€","https://fonogram.es","+34 91 435 12 50","fonogram@fonogram.es","Calle Serrano 88, 28006 Madrid",4.7,93,
    "Studio historique fondé en 1965. Réputé pour les enregistrements acoustiques et voix."),
  // ── Barcelone ──
  S(41,"Estudios Ultramarinos","Barcelone","Espagne","Composition","pro",false,
    ["Électronique","Pop / Variété"],
    {consoles:["SSL AWS 924"],daw:["Pro Tools HDX","Ableton"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073","UA Apollo"],monitoring:["Adam S3H"],instruments:["Moog Sub37","Roland Juno-106"]},
    "€€€","https://ultramarinos.es","+34 93 301 44 18","info@ultramarinos.es","Carrer del Parlament 25, 08015 Barcelona",4.5,58,
    "Studio phare de la scène électronique barcelonaise. Nombreuses productions européennes."),
  S(42,"Estudios Goya","Barcelone","Espagne","Enregistrement","pro",true,
    ["Pop / Variété","Rock / Metal","Hip-Hop / Urbain","Monde / Latin"],
    {consoles:["SSL 4000E"],daw:["Pro Tools HDX"],micros:["Neumann U87","AKG C12","Shure SM7B"],outboard:["Neve 1073","1176 LN","Tube-Tech CL 1B"],monitoring:["Focal Trio11","Yamaha NS10"],instruments:["Yamaha C7","Rhodes Mk2","Roland Juno-106"]},
    "€€€","https://estudiosgoya.com","+34 93 458 22 30","booking@estudiosgoya.com","Carrer de Goya 45, 08013 Barcelona",4.7,112,
    "Référence barcelonaise depuis 1992. 3 salles, mastering interne."),
  S(43,"Estudio Wappa","Barcelone","Espagne","Les deux","pro",false,
    ["Hip-Hop / Urbain","Monde / Latin"],
    {consoles:["SSL SiX"],daw:["Pro Tools HDX"],micros:["Neumann U87","Shure SM7B"],outboard:["Neve 1073","UA Apollo"],monitoring:["Yamaha NS10"],instruments:["Korg Triton","Roland TR-909"]},
    "€€","https://studiowappa.es","+34 93 310 55 66","wappa@studiowappa.es","Carrer del Born 10, 08003 Barcelona",4.3,44,
    "Studio urbain du quartier Born. Spécialisé sons latins et afro."),
  S(44,"Estudios EAC","Barcelone","Espagne","Enregistrement","pro",false,
    ["Classique / Orchestral","Cinéma / TV","Jazz / Soul"],
    {consoles:["SSL 9000"],daw:["Pro Tools HDX"],micros:["Neumann M50","Schoeps MK4"],outboard:["Fairchild 670","EMT 140"],monitoring:["ATC SCM50"],instruments:["Bösendorfer 280","Celesta","Marimba"]},
    "€€€€","https://eac.cat","+34 93 320 00 55","info@eac.cat","Carrer de Pallars 195, 08005 Barcelona",4.8,96,
    "Complexe audiovisuel catalan. Salle orchestrale 300m², bandes originales films et TV."),
  // ── Séville ──
  S(45,"Estudios Riffraff","Séville","Espagne","Enregistrement","pro",false,
    ["Flamenco","Monde / Latin"],
    {consoles:["SSL SiX"],daw:["Pro Tools HDX"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073"],monitoring:["Yamaha NS10"],instruments:["Guitare flamenco","Cajón"]},
    "€€","https://estudiosriffraff.es","+34 95 441 88 77","info@riffraff.es","Calle Sierpes 10, 41004 Séville",4.5,38,
    "Spécialisé flamenco et musiques andalouses. Acoustique naturelle."),
  S(46,"Estudio La Cartuja","Séville","Espagne","Les deux","pro",false,
    ["Pop / Variété","Rock / Metal","Cinéma / TV"],
    {consoles:["SSL AWS 900"],daw:["Pro Tools HDX"],micros:["Neumann U87","AKG C414"],outboard:["Neve 8078"],monitoring:["ATC SCM25A"],instruments:["Steinway B","Ludwig kit"]},
    "€€€","https://estudiolacartuja.com","+34 95 446 33 21","cartuja@estudiolacartuja.com","Calle Américo Vespucio 5, 41092 Séville",4.6,52,
    "Grand studio dans l'île de la Cartuja. 2 salles de prise de son."),
  // ── Valence ──
  S(47,"Estudios Valencia Sound","Valence","Espagne","Les deux","pro",false,
    ["Électronique","Pop / Variété","Monde / Latin"],
    {consoles:["SSL 4000E"],daw:["Pro Tools HDX","Ableton"],micros:["Neumann U87"],outboard:["Neve 1073"],monitoring:["Adam S3H"],instruments:["Roland Juno-106","Korg M1"]},
    "€€€","https://valenciasound.es","+34 96 315 44 00","info@valenciasound.es","Carrer de Colom 22, 46004 Valence",4.3,29,
    "Référence valencienne. Spécialisé électronique et dancefloor."),
  // ── Bilbao ──
  S(48,"Estudios Basondo","Bilbao","Espagne","Enregistrement","pro",false,
    ["Rock / Metal","Pop / Variété"],
    {consoles:["SSL 4000G"],daw:["Pro Tools HDX"],micros:["Neumann U87","Shure SM57","AKG D6"],outboard:["Neve 1073","Distressor"],monitoring:["Focal Trio11 BE","Yamaha NS10"],instruments:["Yamaha C7","Hammond B3","Ludwig 60s kit"]},
    "€€€","https://estudiosbasondo.com","+34 94 415 62 30","basondo@estudiosbasondo.com","Gran Vía 45, 48011 Bilbao",4.6,43,
    "Meilleur studio du Pays Basque. Live room acoustique variable. Rock et metal."),
  // ── Malaga ──
  S(49,"Estudios Costa del Sol","Malaga","Espagne","Les deux","pro",false,
    ["Pop / Variété","Flamenco","Électronique","Monde / Latin"],
    {consoles:["SSL SiX"],daw:["Pro Tools HDX"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073"],monitoring:["Adam T7V"],instruments:["Guitare flamenco","Rhodes"]},
    "€€","https://costadelsolstudio.es","+34 95 221 88 40","info@costadelsolstudio.es","Calle Larios 5, 29005 Malaga",4.3,27,
    "Référence de la Costa del Sol. Mix méditerranéen et production moderne."),
  // ── Grenade ──
  S(50,"Estudio Albaicín","Grenade","Espagne","Enregistrement","pro",false,
    ["Flamenco","Monde / Latin"],
    {consoles:["SSL SiX"],daw:["Pro Tools"],micros:["Neumann U87","Telefunken U47"],outboard:["Neve 1073"],monitoring:["Yamaha NS10"],instruments:["Guitare flamenco","Oud","Cajón"]},
    "€€","https://estudioalbaicin.es","+34 95 822 44 50","albaicin@estudioalbaicin.es","Calle Calderería Nueva 6, 18010 Grenade",4.5,34,
    "Dans le quartier de l'Albaicín. Acoustique en pierre naturelle, spécialisé flamenco."),
  // ── Saragosse ──
  S(51,"Estudio Ebro Sound","Saragosse","Espagne","Enregistrement","pro",false,
    ["Rock / Metal","Pop / Variété"],
    {consoles:["SSL 4000E"],daw:["Pro Tools HDX"],micros:["Neumann U87","Shure SM57"],outboard:["Neve 1073","Distressor"],monitoring:["Focal Trio11"],instruments:["Gibson Les Paul","Ludwig kit"]},
    "€€","https://ebrosound.es","+34 97 644 55 30","ebro@ebrosound.es","Paseo de la Independencia 22, 50004 Saragosse",4.3,21,
    "Studio de référence d'Aragon. Grande salle live pour batteries et groupes."),
  // ── Saint-Sébastien ──
  S(52,"Estudio Donostia","Saint-Sébastien","Espagne","Les deux","pro",false,
    ["Rock / Metal","Jazz / Soul","Pop / Variété"],
    {consoles:["SSL AWS 900"],daw:["Pro Tools HDX"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073","1176 LN"],monitoring:["Focal Trio11"],instruments:["Steinway B","Ludwig kit"]},
    "€€€","https://estudiodonostia.es","+34 94 342 88 60","donostia@estudiodonostia.es","Calle Mayor 10, 20003 Saint-Sébastien",4.6,37,
    "Studio basque haut de gamme. Cadre exceptionnel, acoustique naturelle, proche de la mer."),
  // ── Cordoue ──
  S(53,"Estudio Mezquita Sound","Cordoue","Espagne","Enregistrement","pro",false,
    ["Flamenco","Monde / Latin","Jazz / Soul"],
    {consoles:["SSL SiX"],daw:["Pro Tools"],micros:["Neumann U87","Telefunken U47"],outboard:["Neve 1073"],monitoring:["Yamaha NS10"],instruments:["Guitare flamenco","Oud","Cajón"]},
    "€€","https://mezquitasound.es","+34 95 747 33 20","mezquita@mezquitasound.es","Calle Judíos 8, 14004 Cordoue",4.5,29,
    "Dans le quartier historique de Cordoue. Flamenco et musiques andalouses ancestrales."),
  // ── Alicante ──
  S(54,"Estudio Costa Blanca","Alicante","Espagne","Les deux","pro",false,
    ["Pop / Variété","Électronique","Monde / Latin"],
    {consoles:["SSL SiX"],daw:["Pro Tools","Ableton"],micros:["Neumann U87"],outboard:["UA Apollo"],monitoring:["Adam S3H"],instruments:["Roland Juno-106","Korg M1"]},
    "€€","https://costablancastudio.es","+34 96 514 22 80","costablanca@costablancastudio.es","Rambla de Méndez Núñez 12, 03002 Alicante",4.2,22,
    "Studio méditerranéen ouvert à tous les genres. Ambiance décontractée, tarifs compétitifs."),
  // ── Palma ──
  S(55,"Estudio Mallorca Sound","Palma","Espagne","Les deux","pro",false,
    ["Électronique","Pop / Variété","Monde / Latin"],
    {consoles:["SSL AWS 900"],daw:["Pro Tools HDX","Ableton"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073","UA Apollo"],monitoring:["Adam S3H"],instruments:["Roland Juno-106","Rhodes"]},
    "€€€","https://mallorcasound.es","+34 97 172 88 50","mallorca@mallorcasound.es","Passeig des Born 14, 07012 Palma",4.5,44,
    "Studio des Baléares fréquenté par artistes internationaux. Vue mer, ambiance exclusive."),
  // ── Ibiza ──
  S(56,"Estudio Ibiza","Ibiza","Espagne","Composition","pro",false,
    ["Électronique","Pop / Variété","Hip-Hop / Urbain"],
    {consoles:["SSL AWS 924"],daw:["Ableton Live","Pro Tools HDX"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073","UA Apollo"],monitoring:["Adam S3H","Yamaha NS10"],instruments:["Moog Sub37","Roland TR-909","Oberheim OB-6"]},
    "€€€€","https://ibizastudio.es","+34 97 130 44 80","booking@ibizastudio.es","Calle de la Virgen 28, 07800 Ibiza",4.7,66,
    "Studio de la capitale mondiale de l'électronique. DJ et producteurs du monde entier. Ouvert de mai à octobre."),
  // ── Pampelune ──
  S(57,"Estudio Navarra Sound","Pampelune","Espagne","Enregistrement","pro",false,
    ["Rock / Metal","Pop / Variété","Monde / Latin"],
    {consoles:["SSL SiX"],daw:["Pro Tools"],micros:["Neumann U87","Shure SM57"],outboard:["Neve 1073"],monitoring:["Yamaha NS10"],instruments:["Ludwig kit","Fender Strat"]},
    "€€","https://navarrasound.es","+34 94 822 44 30","navarra@navarrasound.es","Calle Estafeta 14, 31001 Pampelune",4.3,20,
    "Studio de référence de Navarre. Acoustique soignée, nombreuses productions locales."),
  // ── Santander ──
  S(58,"Estudio Cantábrico","Santander","Espagne","Enregistrement","pro",false,
    ["Rock / Metal","Pop / Variété","Monde / Latin"],
    {consoles:["SSL SiX"],daw:["Pro Tools"],micros:["Neumann U87","AKG C414"],outboard:["Neve 1073"],monitoring:["Focal Twin6"],instruments:["Fender Strat","Ludwig kit"]},
    "€€","https://cantabrico.es","+34 94 231 88 20","cantabrico@cantabrico.es","Calle Burgos 8, 39008 Santander",4.2,14,
    "Studio cantabrique face à la mer. Rock, folk et sonorités du nord de l'Espagne."),
];

const emptyForm = {name:"",city:"",country:"France",label:"pro",studioType:"Enregistrement",genres:[],gear:"",priceRange:"€€",website:"",phone:"",email:"",address:"",description:"",images:[]};

function useLeaflet(){
  const [ready,setReady]=useState(!!window.L);
  useEffect(()=>{
    if(window.L){setReady(true);return;}
    const css=document.createElement('link');
    css.rel='stylesheet';
    css.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
    document.head.appendChild(css);
    const js=document.createElement('script');
    js.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
    js.onload=()=>setReady(true);
    document.head.appendChild(js);
  },[]);
  return ready;
}

function LeafletMap({studios,onSelectStudio}){
  const mapRef=useRef(null);
  const instanceRef=useRef(null);
  const markersRef=useRef([]);
  const ready=useLeaflet();

  useEffect(()=>{
    if(!ready||instanceRef.current) return;
    const L=window.L;
    const map=L.map(mapRef.current,{center:[44,0],zoom:5});
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
      attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',maxZoom:18
    }).addTo(map);
    instanceRef.current=map;
    return()=>{map.remove();instanceRef.current=null;};
  },[ready]);

  useEffect(()=>{
    const L=window.L;const map=instanceRef.current;
    if(!ready||!L||!map) return;
    markersRef.current.forEach(m=>m.remove());markersRef.current=[];
    const valid=studios.filter(s=>s.coords);
    valid.forEach(s=>{
      const col=s.legendary?'#EF9F27':s.label==='pro'?'#185FA5':'#1D9E75';
      const icon=L.divIcon({className:'',
        html:`<div style="width:28px;height:28px;border-radius:50%;background:${col};border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:11px;color:#fff;font-weight:700;cursor:pointer;">${s.legendary?'★':s.name[0]}</div>`,
        iconSize:[28,28],iconAnchor:[14,14]});
      const m=L.marker(s.coords,{icon}).addTo(map)
        .bindPopup(`<div style="font-family:sans-serif;min-width:180px"><p style="margin:0 0 3px;font-size:14px;font-weight:600">${s.name}</p><p style="margin:0 0 4px;font-size:12px;color:#555">${s.city} · ${s.studioType}</p>${s.legendary?'<span style="font-size:11px;background:#EF9F27;color:#412402;padding:2px 8px;border-radius:20px">★ Légendaire</span>':''}${s.googleRating?`<p style="margin:4px 0 0;font-size:12px;color:#BA7517">★ ${s.googleRating} (${s.googleReviews})</p>`:''}</div>`,{maxWidth:220})
        .on('click',()=>onSelectStudio(s));
      markersRef.current.push(m);
    });
    if(valid.length){const b=valid.map(s=>s.coords);map.fitBounds(b,{padding:[50,50],maxZoom:13});}
  },[studios,ready]);

  if(!ready) return <div style={{height:500,display:'flex',alignItems:'center',justifyContent:'center',background:'var(--color-background-secondary)',borderRadius:'var(--border-radius-lg)'}}>
    <p style={{fontSize:13,color:'var(--color-text-secondary)'}}>Chargement de la carte…</p></div>;

  return <div>
    <div ref={mapRef} style={{width:'100%',height:'500px',borderRadius:'var(--border-radius-lg)',overflow:'hidden',border:'0.5px solid var(--color-border-tertiary)'}}/>
    <div style={{display:'flex',gap:14,marginTop:10,flexWrap:'wrap'}}>
      {[{c:'#EF9F27',l:'Légendaire ★'},{c:'#185FA5',l:'Studio pro'},{c:'#1D9E75',l:'Home studio'}].map(x=>(
        <div key={x.l} style={{display:'flex',alignItems:'center',gap:5}}>
          <div style={{width:10,height:10,borderRadius:'50%',background:x.c}}/>
          <span style={{fontSize:12,color:'var(--color-text-secondary)'}}>{x.l}</span>
        </div>
      ))}
      <span style={{fontSize:12,color:'var(--color-text-tertiary)',marginLeft:'auto'}}>Cliquer sur un pin → fiche studio</span>
    </div>
  </div>;
}

function Stars({rating,size=13}){
  return <span style={{display:"inline-flex",alignItems:"center",gap:1}}>
    {[1,2,3,4,5].map(i=>(
      <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={i<=Math.floor(rating)?"#EF9F27":"none"} stroke="#EF9F27" strokeWidth="1.5">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    ))}
  </span>;
}

function ImageGallery({images}){
  const [a,setA]=useState(0);
  if(!images||!images.length) return <div style={{height:220,background:"var(--color-background-secondary)",borderRadius:"var(--border-radius-md)",display:"flex",alignItems:"center",justifyContent:"center"}}><p style={{fontSize:13,color:"var(--color-text-tertiary)"}}>Aucune photo disponible</p></div>;
  return <div>
    <div style={{position:"relative",borderRadius:"var(--border-radius-md)",overflow:"hidden",height:220,marginBottom:6}}>
      <img src={images[a]} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>
      {images.length>1&&<>
        <button onClick={e=>{e.stopPropagation();setA(v=>(v-1+images.length)%images.length);}} style={{position:"absolute",left:8,top:"50%",transform:"translateY(-50%)",background:"rgba(0,0,0,0.5)",border:"none",color:"#fff",borderRadius:"50%",width:30,height:30,cursor:"pointer",fontSize:16}}>‹</button>
        <button onClick={e=>{e.stopPropagation();setA(v=>(v+1)%images.length);}} style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",background:"rgba(0,0,0,0.5)",border:"none",color:"#fff",borderRadius:"50%",width:30,height:30,cursor:"pointer",fontSize:16}}>›</button>
        <div style={{position:"absolute",bottom:8,right:8,background:"rgba(0,0,0,0.5)",color:"#fff",fontSize:11,padding:"2px 8px",borderRadius:20}}>{a+1}/{images.length}</div>
      </>}
    </div>
    {images.length>1&&<div style={{display:"flex",gap:5}}>{images.map((img,i)=><div key={i} onClick={()=>setA(i)} style={{width:54,height:38,borderRadius:4,overflow:"hidden",cursor:"pointer",border:a===i?"2px solid #185FA5":"2px solid transparent",flexShrink:0}}><img src={img} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/></div>)}</div>}
  </div>;
}

function GearSection({gear}){
  const secs=[{k:"consoles",l:"Consoles"},{k:"daw",l:"DAW"},{k:"micros",l:"Microphones"},{k:"outboard",l:"Outboard"},{k:"monitoring",l:"Monitoring"},{k:"instruments",l:"Instruments"},{k:"autre",l:"Équipements"}];
  return <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(175px,1fr))",gap:8}}>
    {secs.filter(s=>gear[s.k]?.length>0).map(s=><div key={s.k} style={{background:"var(--color-background-secondary)",borderRadius:"var(--border-radius-md)",padding:"0.65rem 0.75rem"}}>
      <p style={{margin:"0 0 5px",fontSize:11,color:"var(--color-text-secondary)",fontWeight:500,textTransform:"uppercase",letterSpacing:"0.05em"}}>{s.l}</p>
      <div style={{display:"flex",flexWrap:"wrap",gap:3}}>{gear[s.k].map(g=><span key={g} style={{fontSize:11,padding:"2px 7px",borderRadius:20,background:"var(--color-background-warning)",color:"var(--color-text-warning)"}}>{g}</span>)}</div>
    </div>)}
  </div>;
}

function ReviewSection({studio,onAddReview,isAdmin,onValidate}){
  const [open,setOpen]=useState(false);
  const [form,setForm]=useState({pseudo:"",rating:5,text:""});
  const [submitted,setSubmitted]=useState(false);
  const submit=()=>{
    if(!form.pseudo.trim()||!form.text.trim()) return;
    onAddReview(studio.id,{...form,date:new Date().toLocaleDateString("fr-FR"),validated:false,id:Date.now()});
    setSubmitted(true);setTimeout(()=>{setSubmitted(false);setOpen(false);setForm({pseudo:"",rating:5,text:""});},2000);
  };
  const val=studio.reviews.filter(r=>r.validated);
  const pend=studio.reviews.filter(r=>!r.validated);
  return <div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
      <p style={{margin:0,fontSize:14,fontWeight:500}}>Avis ({val.length})</p>
      <button onClick={()=>setOpen(!open)} style={{fontSize:12,padding:"4px 10px"}}>{open?"Annuler":"Laisser un avis ↗"}</button>
    </div>
    {open&&<div style={{background:"var(--color-background-secondary)",borderRadius:"var(--border-radius-md)",padding:"0.9rem",marginBottom:10}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr auto",gap:8,marginBottom:8}}>
        <input value={form.pseudo} onChange={e=>setForm(f=>({...f,pseudo:e.target.value}))} placeholder="Votre pseudo" style={{fontSize:13}}/>
        <select value={form.rating} onChange={e=>setForm(f=>({...f,rating:Number(e.target.value)}))} style={{width:90}}>
          {[5,4,3,2,1].map(n=><option key={n} value={n}>{"★".repeat(n)} {n}/5</option>)}
        </select>
      </div>
      <textarea value={form.text} onChange={e=>setForm(f=>({...f,text:e.target.value}))} placeholder="Décrivez votre expérience..." style={{width:"100%",height:70,boxSizing:"border-box",resize:"vertical",fontSize:13,padding:"7px 10px",border:"0.5px solid var(--color-border-secondary)",borderRadius:"var(--border-radius-md)",background:"var(--color-background-primary)",color:"var(--color-text-primary)"}}/>
      <p style={{margin:"5px 0 8px",fontSize:11,color:"var(--color-text-tertiary)"}}>Visible après validation admin.</p>
      <button onClick={submit} style={{fontWeight:500,fontSize:12,background:submitted?"var(--color-background-success)":undefined,color:submitted?"var(--color-text-success)":undefined}}>{submitted?"Envoyé ✓":"Soumettre ↗"}</button>
    </div>}
    {isAdmin&&pend.length>0&&<div style={{background:"var(--color-background-warning)",border:"0.5px solid var(--color-border-warning)",borderRadius:"var(--border-radius-md)",padding:"0.75rem",marginBottom:10}}>
      <p style={{margin:"0 0 8px",fontSize:12,fontWeight:500,color:"var(--color-text-warning)"}}>⏳ {pend.length} avis en attente</p>
      {pend.map(r=><div key={r.id} style={{background:"var(--color-background-primary)",borderRadius:"var(--border-radius-md)",padding:"8px 10px",marginBottom:6}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
          <span style={{fontSize:12,fontWeight:500}}>{r.pseudo}</span>
          <div style={{display:"flex",gap:6}}>
            <button onClick={()=>onValidate(studio.id,r.id,true)} style={{fontSize:11,padding:"3px 8px",color:"var(--color-text-success)",background:"var(--color-background-success)"}}>Valider</button>
            <button onClick={()=>onValidate(studio.id,r.id,false)} style={{fontSize:11,padding:"3px 8px",color:"var(--color-text-danger)",background:"var(--color-background-danger)"}}>Refuser</button>
          </div>
        </div>
        <p style={{margin:0,fontSize:12,color:"var(--color-text-secondary)"}}>{r.text}</p>
      </div>)}
    </div>}
    {val.length===0?<p style={{fontSize:13,color:"var(--color-text-tertiary)",fontStyle:"italic"}}>Aucun avis pour le moment.</p>
    :<div style={{display:"flex",flexDirection:"column",gap:8}}>{val.map(r=><div key={r.id} style={{background:"var(--color-background-secondary)",borderRadius:"var(--border-radius-md)",padding:"0.75rem"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:28,height:28,borderRadius:"50%",background:"var(--color-background-info)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:500,color:"var(--color-text-info)"}}>{r.pseudo[0].toUpperCase()}</div>
          <span style={{fontSize:13,fontWeight:500}}>{r.pseudo}</span><Stars rating={r.rating} size={12}/>
        </div>
        <span style={{fontSize:11,color:"var(--color-text-tertiary)"}}>{r.date}</span>
      </div>
      <p style={{margin:0,fontSize:13,color:"var(--color-text-secondary)",lineHeight:1.6}}>{r.text}</p>
    </div>)}</div>}
  </div>;
}

function StudioDetail({studio,onClose,onAddReview,isAdmin,onValidate}){
  const [tab,setTab]=useState("photos");
  const tb=(t,l)=><button onClick={()=>setTab(t)} style={{padding:"8px 16px",fontSize:13,fontWeight:tab===t?500:400,color:tab===t?"var(--color-text-info)":"var(--color-text-secondary)",background:"transparent",border:"none",borderBottom:tab===t?"2px solid #185FA5":"2px solid transparent",cursor:"pointer",borderRadius:0}}>{l}</button>;
  return <div style={{background:"var(--color-background-primary)",borderRadius:"var(--border-radius-lg)",border:"0.5px solid var(--color-border-tertiary)",overflow:"hidden"}}>
    <div style={{display:"flex",alignItems:"center",gap:10,padding:"10px 16px",borderBottom:"0.5px solid var(--color-border-tertiary)",background:"var(--color-background-secondary)"}}>
      <button onClick={onClose} style={{display:"flex",alignItems:"center",gap:5,fontSize:13,color:"var(--color-text-secondary)",padding:"4px 8px"}}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>Retour
      </button>
      <span style={{fontSize:13,color:"var(--color-text-tertiary)"}}>/</span>
      <span style={{fontSize:13,fontWeight:500}}>{studio.name}</span>
      {studio.legendary&&<span style={{marginLeft:"auto",fontSize:11,padding:"2px 10px",borderRadius:20,background:"#EF9F27",color:"#412402",fontWeight:500}}>★ Légendaire</span>}
    </div>
    <div style={{padding:"1.25rem"}}>
      <div style={{marginBottom:12}}>
        <p style={{margin:"0 0 6px",fontWeight:500,fontSize:20}}>{studio.name}</p>
        <div style={{display:"flex",alignItems:"center",gap:7,flexWrap:"wrap"}}>
          <span style={{fontSize:11,padding:"2px 9px",borderRadius:20,background:LABEL_COLORS[studio.label].bg,color:LABEL_COLORS[studio.label].color,fontWeight:500}}>{studio.label==="pro"?"Studio pro":"Home studio"}</span>
          <span style={{fontSize:11,padding:"2px 9px",borderRadius:20,background:"var(--color-background-secondary)",color:"var(--color-text-secondary)",border:"0.5px solid var(--color-border-tertiary)"}}>{studio.studioType}</span>
          <span style={{fontSize:13,color:"var(--color-text-secondary)"}}>{studio.city}, {studio.country}</span>
          <span style={{fontSize:13,fontWeight:500,color:pc(studio.priceRange)}}>{studio.priceRange} · {PRICE_LABELS[studio.priceRange]}</span>
        </div>
        {studio.googleRating&&<div style={{display:"flex",alignItems:"center",gap:6,marginTop:6}}>
          <Stars rating={studio.googleRating} size={14}/>
          <span style={{fontSize:13,fontWeight:500,color:"#BA7517"}}>{studio.googleRating}/5</span>
          <span style={{fontSize:12,color:"var(--color-text-tertiary)"}}>— {studio.googleReviews} avis Google</span>
        </div>}
      </div>
      <p style={{margin:"0 0 14px",fontSize:14,lineHeight:1.75}}>{studio.description}</p>
      <div style={{display:"flex",borderBottom:"0.5px solid var(--color-border-tertiary)",marginBottom:16,gap:0,overflowX:"auto"}}>
        {tb("photos","Photos")}{tb("equipement","Équipement")}{tb("contact","Contact")}{tb("avis",`Avis (${studio.reviews.filter(r=>r.validated).length})`)}
      </div>
      {tab==="photos"&&<div><ImageGallery images={studio.images}/><div style={{display:"flex",flexWrap:"wrap",gap:4,marginTop:12}}>{studio.genres.map(g=><span key={g} style={{background:"var(--color-background-info)",color:"var(--color-text-info)",fontSize:11,padding:"2px 9px",borderRadius:20}}>{g}</span>)}</div></div>}
      {tab==="equipement"&&(studio.gear&&typeof studio.gear==="object"&&!Array.isArray(studio.gear)?<GearSection gear={studio.gear}/>:<div style={{display:"flex",flexWrap:"wrap",gap:4}}>{(Array.isArray(studio.gear)?studio.gear:[]).map(g=><span key={g} style={{background:"var(--color-background-warning)",color:"var(--color-text-warning)",fontSize:12,padding:"3px 10px",borderRadius:20}}>{g}</span>)}</div>)}
      {tab==="contact"&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        {[{icon:"📍",label:"Adresse",val:studio.address},{icon:"📞",label:"Téléphone",val:studio.phone},{icon:"✉️",label:"Email",val:studio.email},{icon:"🌐",label:"Site web",val:studio.website,link:true}].filter(i=>i.val).map(item=><div key={item.label} style={{background:"var(--color-background-secondary)",borderRadius:"var(--border-radius-md)",padding:"0.75rem"}}>
          <p style={{margin:"0 0 3px",fontSize:11,color:"var(--color-text-secondary)",fontWeight:500}}>{item.icon} {item.label}</p>
          {item.link?<a href={item.val} target="_blank" rel="noreferrer" style={{fontSize:13,color:"var(--color-text-info)"}}>{item.val.replace("https://","")}</a>:<p style={{margin:0,fontSize:13}}>{item.val}</p>}
        </div>)}
        <div style={{gridColumn:"1/-1",marginTop:4}}><button onClick={()=>setTab("avis")} style={{fontWeight:500,width:"100%"}}>Envoyer une demande de réservation ↗</button></div>
      </div>}
      {tab==="avis"&&<ReviewSection studio={studio} onAddReview={onAddReview} isAdmin={isAdmin} onValidate={onValidate}/>}
    </div>
  </div>;
}

function StudioCard({studio,onClick}){
  const [hov,setHov]=useState(false);
  return <div onClick={onClick} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
    style={{background:hov?"var(--color-background-secondary)":"var(--color-background-primary)",border:hov?"0.5px solid var(--color-border-info)":"0.5px solid var(--color-border-tertiary)",borderRadius:"var(--border-radius-lg)",padding:"0.85rem 1rem",cursor:"pointer",position:"relative",transition:"background 0.15s, border-color 0.15s, box-shadow 0.15s",boxShadow:hov?"0 4px 16px rgba(24,95,165,0.10)":"none"}}>
    {studio.legendary&&<div style={{position:"absolute",top:0,right:12,background:"#EF9F27",color:"#412402",fontSize:10,fontWeight:500,padding:"2px 8px",borderRadius:"0 0 6px 6px"}}>★ Légendaire</div>}
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginTop:studio.legendary?10:0,marginBottom:5}}>
      <p style={{margin:0,fontWeight:500,fontSize:14,flex:1,paddingRight:8,lineHeight:1.3}}>{studio.name}</p>
      <span style={{fontSize:12,fontWeight:500,color:pc(studio.priceRange),flexShrink:0}}>{studio.priceRange}</span>
    </div>
    <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:6,flexWrap:"wrap"}}>
      <span style={{fontSize:10,padding:"2px 7px",borderRadius:20,background:LABEL_COLORS[studio.label].bg,color:LABEL_COLORS[studio.label].color,fontWeight:500}}>{studio.label==="pro"?"Studio pro":"Home studio"}</span>
      <span style={{fontSize:10,padding:"2px 7px",borderRadius:20,background:"var(--color-background-secondary)",color:"var(--color-text-secondary)",border:"0.5px solid var(--color-border-tertiary)"}}>{studio.studioType}</span>
      <span style={{fontSize:11,color:"var(--color-text-secondary)"}}>{studio.city}</span>
    </div>
    {studio.googleRating&&<div style={{display:"flex",alignItems:"center",gap:4,marginBottom:5}}>
      <Stars rating={studio.googleRating} size={11}/>
      <span style={{fontSize:11,color:"#BA7517",fontWeight:500}}>{studio.googleRating}</span>
      <span style={{fontSize:11,color:"var(--color-text-tertiary)"}}>({studio.googleReviews})</span>
    </div>}
    <div style={{display:"flex",flexWrap:"wrap",gap:3}}>
      {studio.genres.slice(0,2).map(g=><span key={g} style={{background:"var(--color-background-info)",color:"var(--color-text-info)",fontSize:10,padding:"1px 6px",borderRadius:20}}>{g}</span>)}
      {studio.genres.length>2&&<span style={{fontSize:10,color:"var(--color-text-tertiary)"}}>+{studio.genres.length-2}</span>}
    </div>
    <div style={{display:"flex",justifyContent:"flex-end",marginTop:8}}>
      <span style={{fontSize:11,color:"var(--color-text-info)"}}>Voir la fiche →</span>
    </div>
  </div>;
}

export default function App(){
  const [studios,setStudios]=useState(STUDIOS);
  const [view,setView]=useState("list");
  const [search,setSearch]=useState("");
  const [fCountry,setFCountry]=useState("Tous");
  const [fCity,setFCity]=useState("Toutes");
  const [fGenre,setFGenre]=useState("Tous genres");
  const [fPrice,setFPrice]=useState("Tous");
  const [fLabel,setFLabel]=useState("Tous");
  const [fType,setFType]=useState("Tous");
  const [selected,setSelected]=useState(null);
  const [addOpen,setAddOpen]=useState(false);
  const [form,setForm]=useState(emptyForm);
  const [formErrors,setFormErrors]=useState({});
  const [addSuccess,setAddSuccess]=useState(false);
  const [geocoding,setGeocoding]=useState(false);
  const [adminOpen,setAdminOpen]=useState(false);
  const [adminPwd,setAdminPwd]=useState("");
  const [adminAuth,setAdminAuth]=useState(false);
  const [adminError,setAdminError]=useState(false);
  const fileRef=useRef();

  const filteredCities=useMemo(()=>{
    const src=fCountry==="Tous"?studios:studios.filter(s=>s.country===fCountry);
    return [...new Set(src.map(s=>s.city))].sort();
  },[studios,fCountry]);

  const filtered=useMemo(()=>studios.filter(s=>{
    const q=search.toLowerCase();
    return(!q||s.name.toLowerCase().includes(q)||s.city.toLowerCase().includes(q))
      &&(fCountry==="Tous"||s.country===fCountry)
      &&(fCity==="Toutes"||s.city===fCity)
      &&(fGenre==="Tous genres"||s.genres.includes(fGenre))
      &&(fPrice==="Tous"||s.priceRange===fPrice)
      &&(fLabel==="Tous"||s.label===fLabel)
      &&(fType==="Tous"||s.studioType===fType||s.studioType==="Les deux");
  }),[studios,search,fCountry,fCity,fGenre,fPrice,fLabel,fType]);

  const addReview=(sid,r)=>{setStudios(p=>p.map(s=>s.id===sid?{...s,reviews:[...s.reviews,r]}:s));setSelected(p=>p&&p.id===sid?{...p,reviews:[...p.reviews,r]}:p);};
  const validateReview=(sid,rid,approve)=>{
    const upd=s=>approve?s.reviews.map(r=>r.id===rid?{...r,validated:true}:r):s.reviews.filter(r=>r.id!==rid);
    setStudios(p=>p.map(s=>s.id===sid?{...s,reviews:upd(s)}:s));
    setSelected(p=>p&&p.id===sid?{...p,reviews:upd(p)}:p);
  };
  const toggleLeg=(id)=>{setStudios(p=>p.map(s=>s.id===id?{...s,legendary:!s.legendary}:s));setSelected(p=>p&&p.id===id?{...p,legendary:!p.legendary}:p);};
  const handleFiles=(e)=>{Array.from(e.target.files).forEach(f=>{const r=new FileReader();r.onload=ev=>setForm(fm=>({...fm,images:[...fm.images,ev.target.result]}));r.readAsDataURL(f);});};
  const addUrl=()=>{const u=prompt("URL:");if(u&&u.startsWith("http")) setForm(f=>({...f,images:[...f.images,u]}));};
  const validate=()=>{const e={};if(!form.name.trim())e.name="Requis";if(!form.city.trim())e.city="Requis";if(!form.description.trim())e.description="Requis";if(!form.genres.length)e.genres="Au moins un genre";setFormErrors(e);return !Object.keys(e).length;};

  const handleAddSubmit=async()=>{
    if(!validate()) return;
    setGeocoding(true);
    const coords=await geocode(form.address,form.city,form.country);
    setGeocoding(false);
    const g={autre:form.gear.split(",").map(x=>x.trim()).filter(Boolean)};
    setStudios(p=>[{...form,id:Date.now(),gear:g,legendary:false,googleRating:null,googleReviews:null,reviews:[],coords},...p]);
    setAddSuccess(true);
    setTimeout(()=>{setAddSuccess(false);setAddOpen(false);setForm(emptyForm);setFormErrors({});},2000);
  };

  const sel=selected?studios.find(s=>s.id===selected.id)||selected:null;
  const inp=(e)=>({width:"100%",boxSizing:"border-box",border:`0.5px solid ${e?"var(--color-border-danger)":"var(--color-border-secondary)"}`,borderRadius:"var(--border-radius-md)",padding:"7px 10px",fontSize:13,background:"var(--color-background-primary)",color:"var(--color-text-primary)",outline:"none"});
  const lbl={fontSize:12,color:"var(--color-text-secondary)",display:"block",marginBottom:4,fontWeight:500};

  return <div style={{fontFamily:"var(--font-sans)",maxWidth:960,margin:"0 auto",padding:"1.5rem 1rem"}}>

    {/* Header */}
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.25rem",flexWrap:"wrap",gap:10}}>
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:38,height:38,borderRadius:"50%",background:"var(--color-background-info)",display:"flex",alignItems:"center",justifyContent:"center"}}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-info)" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
          </div>
          <div>
            <p style={{margin:0,fontSize:21,fontWeight:500,color:"var(--color-text-primary)"}}>Studio Finder</p>
            <p style={{margin:0,fontSize:12,color:"var(--color-text-secondary)"}}>{studios.length} studios · France & Espagne</p>
          </div>
        </div>
        <div style={{display:"flex",background:"var(--color-background-secondary)",borderRadius:"var(--border-radius-md)",border:"0.5px solid var(--color-border-tertiary)",overflow:"hidden",marginLeft:4}}>
          {[{id:"list",icon:<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,label:"Liste"},
            {id:"map",icon:<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>,label:"Map"}
          ].map(v=><button key={v.id} onClick={()=>{setView(v.id);setSelected(null);}} style={{padding:"6px 14px",fontSize:12,fontWeight:view===v.id?500:400,background:view===v.id?"var(--color-background-primary)":"transparent",color:view===v.id?(v.id==="map"?"var(--color-text-info)":"var(--color-text-primary)"):"var(--color-text-secondary)",border:"none",borderRight:v.id==="list"?"0.5px solid var(--color-border-tertiary)":"none",cursor:"pointer",display:"flex",alignItems:"center",gap:5}}>{v.icon}{v.label}</button>)}
        </div>
      </div>
      <div style={{display:"flex",gap:8}}>
        <button onClick={()=>{setAdminOpen(!adminOpen);setAddOpen(false);setSelected(null);}} style={{padding:"7px 14px",fontSize:12,color:"var(--color-text-secondary)"}}>⚙ Admin</button>
        <button onClick={()=>{setAddOpen(!addOpen);setAdminOpen(false);setSelected(null);}} style={{fontWeight:500,padding:"7px 14px"}}>{addOpen?"Annuler":"+ Ajouter mon studio ↗"}</button>
      </div>
    </div>

    {/* Admin */}
    {adminOpen&&<div style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:"var(--border-radius-lg)",padding:"1.25rem",marginBottom:"1.25rem"}}>
      {!adminAuth?<div>
        <p style={{margin:"0 0 8px",fontSize:15,fontWeight:500}}>Accès administrateur</p>
        <div style={{display:"flex",gap:8}}>
          <input type="password" value={adminPwd} onChange={e=>setAdminPwd(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){adminPwd===ADMIN_PASSWORD?(setAdminAuth(true),setAdminError(false)):setAdminError(true);}}} placeholder="Mot de passe" style={{flex:1}}/>
          <button onClick={()=>{adminPwd===ADMIN_PASSWORD?(setAdminAuth(true),setAdminError(false)):setAdminError(true);}} style={{fontWeight:500}}>Connexion</button>
        </div>
        {adminError&&<p style={{fontSize:11,color:"var(--color-text-danger)",marginTop:4}}>Mot de passe incorrect</p>}
      </div>:<div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <p style={{margin:0,fontSize:15,fontWeight:500}}>Labels légendaires</p>
          <button onClick={()=>{setAdminAuth(false);setAdminOpen(false);setAdminPwd("");}} style={{fontSize:12}}>Déconnexion</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))",gap:6,maxHeight:260,overflowY:"auto"}}>
          {[...studios].sort((a,b)=>a.name.localeCompare(b.name)).map(s=><div key={s.id} onClick={()=>toggleLeg(s.id)} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"7px 10px",borderRadius:"var(--border-radius-md)",border:s.legendary?"1.5px solid #BA7517":"0.5px solid var(--color-border-tertiary)",background:s.legendary?"#FAEEDA":"var(--color-background-secondary)",cursor:"pointer"}}>
            <div><p style={{margin:0,fontSize:12,fontWeight:500,color:s.legendary?"#633806":"var(--color-text-primary)"}}>{s.name}</p><p style={{margin:0,fontSize:10,color:s.legendary?"#854F0B":"var(--color-text-secondary)"}}>{s.city}</p></div>
            <span style={{fontSize:10,padding:"2px 7px",borderRadius:20,background:s.legendary?"#EF9F27":"var(--color-background-primary)",color:s.legendary?"#412402":"var(--color-text-tertiary)",fontWeight:500,border:s.legendary?"none":"0.5px solid var(--color-border-tertiary)"}}>{s.legendary?"★":"—"}</span>
          </div>)}
        </div>
      </div>}
    </div>}

    {/* Add Form */}
    {addOpen&&<div style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:"var(--border-radius-lg)",padding:"1.25rem",marginBottom:"1.25rem"}}>
      <p style={{margin:"0 0 1rem",fontSize:16,fontWeight:500}}>Référencer mon studio</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
        <div><span style={lbl}>Type</span><div style={{display:"flex",gap:6}}>{[{val:"pro",label:"Studio pro"},{val:"home",label:"Home studio"}].map(o=><div key={o.val} onClick={()=>setForm(f=>({...f,label:o.val}))} style={{flex:1,padding:"8px",borderRadius:"var(--border-radius-md)",border:form.label===o.val?`1.5px solid ${LABEL_COLORS[o.val].color}`:"0.5px solid var(--color-border-tertiary)",background:form.label===o.val?LABEL_COLORS[o.val].bg:"var(--color-background-secondary)",cursor:"pointer",textAlign:"center"}}><p style={{margin:0,fontSize:12,fontWeight:500,color:form.label===o.val?LABEL_COLORS[o.val].color:"var(--color-text-secondary)"}}>{o.label}</p></div>)}</div></div>
        <div><span style={lbl}>Activité</span><div style={{display:"flex",gap:6}}>{["Enregistrement","Composition","Les deux"].map(o=><div key={o} onClick={()=>setForm(f=>({...f,studioType:o}))} style={{flex:1,padding:"8px 4px",borderRadius:"var(--border-radius-md)",border:form.studioType===o?"1.5px solid #185FA5":"0.5px solid var(--color-border-tertiary)",background:form.studioType===o?"#E6F1FB":"var(--color-background-secondary)",cursor:"pointer",textAlign:"center"}}><p style={{margin:0,fontSize:11,fontWeight:500,color:form.studioType===o?"#0C447C":"var(--color-text-secondary)"}}>{o}</p></div>)}</div></div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
        <div><label style={lbl}>Nom *</label><input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Studio Lumière" style={inp(formErrors.name)}/>{formErrors.name&&<p style={{fontSize:11,color:"var(--color-text-danger)",marginTop:3}}>{formErrors.name}</p>}</div>
        <div><label style={lbl}>Ville *</label><input value={form.city} onChange={e=>setForm(f=>({...f,city:e.target.value}))} placeholder="Paris" style={inp(formErrors.city)}/>{formErrors.city&&<p style={{fontSize:11,color:"var(--color-text-danger)",marginTop:3}}>{formErrors.city}</p>}</div>
        <div><label style={lbl}>Adresse <span style={{fontWeight:400,color:"var(--color-text-tertiary)"}}>(placement précis sur la map)</span></label><input value={form.address} onChange={e=>setForm(f=>({...f,address:e.target.value}))} placeholder="12 Rue de la Paix, 75001 Paris" style={inp(false)}/></div>
        <div><label style={lbl}>Pays</label><select value={form.country} onChange={e=>setForm(f=>({...f,country:e.target.value}))} style={{width:"100%",boxSizing:"border-box"}}><option>France</option><option>Espagne</option></select></div>
        <div><label style={lbl}>Téléphone</label><input value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} placeholder="+33 1 23 45 67 89" style={inp(false)}/></div>
        <div><label style={lbl}>Email</label><input value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} placeholder="contact@monstudio.fr" style={inp(false)}/></div>
        <div><label style={lbl}>Site web</label><input value={form.website} onChange={e=>setForm(f=>({...f,website:e.target.value}))} placeholder="https://monstudio.fr" style={inp(false)}/></div>
        <div><label style={lbl}>Budget</label><select value={form.priceRange} onChange={e=>setForm(f=>({...f,priceRange:e.target.value}))} style={{width:"100%",boxSizing:"border-box"}}>{PRICES.map(p=><option key={p} value={p}>{p} · {PRICE_LABELS[p]}</option>)}</select></div>
      </div>
      <div style={{marginBottom:10}}><label style={lbl}>Équipements</label><input value={form.gear} onChange={e=>setForm(f=>({...f,gear:e.target.value}))} placeholder="SSL 9000J, Pro Tools HDX, Neve 1073..." style={inp(false)}/></div>
      <div style={{marginBottom:10}}>
        <label style={lbl}>Genres * {formErrors.genres&&<span style={{color:"var(--color-text-danger)"}}>— {formErrors.genres}</span>}</label>
        <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
          {GENRES.filter(g=>g!=="Tous genres").map(g=><span key={g} onClick={()=>setForm(f=>({...f,genres:f.genres.includes(g)?f.genres.filter(x=>x!==g):[...f.genres,g]}))} style={{fontSize:12,padding:"4px 10px",borderRadius:20,cursor:"pointer",border:form.genres.includes(g)?"1.5px solid #185FA5":"0.5px solid var(--color-border-tertiary)",background:form.genres.includes(g)?"#E6F1FB":"var(--color-background-secondary)",color:form.genres.includes(g)?"#0C447C":"var(--color-text-secondary)",fontWeight:form.genres.includes(g)?500:400}}>{g}</span>)}
        </div>
      </div>
      <div style={{marginBottom:10}}>
        <label style={lbl}>Photos</label>
        <div style={{display:"flex",gap:6,flexWrap:"wrap",alignItems:"center",marginBottom:6}}>
          {form.images.map((img,i)=><div key={i} style={{position:"relative",width:60,height:42,borderRadius:4,overflow:"hidden",border:"0.5px solid var(--color-border-tertiary)"}}><img src={img} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/><button onClick={()=>setForm(f=>({...f,images:f.images.filter((_,j)=>j!==i)}))} style={{position:"absolute",top:1,right:1,background:"rgba(0,0,0,0.6)",border:"none",color:"#fff",borderRadius:"50%",width:14,height:14,cursor:"pointer",fontSize:9,padding:0}}>✕</button></div>)}
        </div>
        <div style={{display:"flex",gap:8}}>
          <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleFiles} style={{display:"none"}}/>
          <button onClick={()=>fileRef.current.click()} style={{fontSize:12,padding:"6px 12px"}}>📁 Upload</button>
          <button onClick={addUrl} style={{fontSize:12,padding:"6px 12px"}}>🔗 URL</button>
        </div>
      </div>
      <div style={{marginBottom:14}}><label style={lbl}>Description *</label><textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Ambiance, spécialités, atouts..." style={{...inp(formErrors.description),height:70,resize:"vertical"}}/>{formErrors.description&&<p style={{fontSize:11,color:"var(--color-text-danger)",marginTop:3}}>{formErrors.description}</p>}</div>
      <button onClick={handleAddSubmit} disabled={geocoding} style={{fontWeight:500,opacity:geocoding?0.7:1,background:addSuccess?"var(--color-background-success)":undefined,color:addSuccess?"var(--color-text-success)":undefined}}>
        {geocoding?"Géolocalisation…":addSuccess?"Studio ajouté ✓":"Publier mon studio ↗"}
      </button>
    </div>}

    {/* Detail / List / Map */}
    {sel&&!addOpen&&!adminOpen
      ?<StudioDetail studio={sel} onClose={()=>setSelected(null)} onAddReview={addReview} isAdmin={adminAuth} onValidate={validateReview}/>
      :<>
        {!addOpen&&!adminOpen&&<div style={{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:"var(--border-radius-lg)",padding:"1rem",marginBottom:"1rem"}}>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher un studio, une ville..." style={{width:"100%",marginBottom:10,boxSizing:"border-box"}}/>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(128px,1fr))",gap:8}}>
            <select value={fCountry} onChange={e=>{setFCountry(e.target.value);setFCity("Toutes");}}>{["Tous","France","Espagne"].map(c=><option key={c}>{c}</option>)}</select>
            <select value={fCity} onChange={e=>setFCity(e.target.value)}><option value="Toutes">Toutes les villes</option>{filteredCities.map(c=><option key={c}>{c}</option>)}</select>
            <select value={fType} onChange={e=>setFType(e.target.value)}><option value="Tous">Tous types</option>{STUDIO_TYPES.map(t=><option key={t}>{t}</option>)}</select>
            <select value={fGenre} onChange={e=>setFGenre(e.target.value)}>{GENRES.map(g=><option key={g}>{g}</option>)}</select>
            <select value={fPrice} onChange={e=>setFPrice(e.target.value)}><option value="Tous">Tous budgets</option>{PRICES.map(p=><option key={p} value={p}>{p} · {PRICE_LABELS[p]}</option>)}</select>
            <select value={fLabel} onChange={e=>setFLabel(e.target.value)}><option value="Tous">Pro + Home</option><option value="pro">Studio pro</option><option value="home">Home studio</option></select>
          </div>
        </div>}

        {view==="list"&&!addOpen&&!adminOpen&&<>
          <p style={{fontSize:13,color:"var(--color-text-secondary)",marginBottom:10}}>
            <strong style={{color:"var(--color-text-primary)"}}>{filtered.length}</strong> studio{filtered.length!==1?"s":""} trouvé{filtered.length!==1?"s":""}
            {filtered.filter(s=>s.legendary).length>0&&<span style={{marginLeft:8,color:"#BA7517"}}>· ★ {filtered.filter(s=>s.legendary).length} légendaire{filtered.filter(s=>s.legendary).length>1?"s":""}</span>}
          </p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(265px,1fr))",gap:10}}>
            {filtered.map(s=><StudioCard key={s.id} studio={s} onClick={()=>setSelected(s)}/>)}
            {!filtered.length&&<div style={{gridColumn:"1/-1",textAlign:"center",padding:"2.5rem",color:"var(--color-text-secondary)"}}><p>Aucun studio ne correspond.</p></div>}
          </div>
        </>}

        {view==="map"&&!addOpen&&!adminOpen&&<div>
          <p style={{fontSize:13,color:"var(--color-text-secondary)",marginBottom:10}}>
            <strong style={{color:"var(--color-text-primary)"}}>{filtered.filter(s=>s.coords).length}</strong> studios sur la carte
          </p>
          <LeafletMap studios={filtered} onSelectStudio={s=>setSelected(s)}/>
        </div>}
      </>}
  </div>;
}
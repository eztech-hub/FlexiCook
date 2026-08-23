export type RecipePhotoCredit = {
  recipeId: string;
  recipeTitle: string;
  creator: string;
  license: string;
  licenseUrl: string | null;
  sourceFile: string;
  sourceFileUrl: string;
};

export const recipePhotoCredits: readonly RecipePhotoCredit[] = [
  {
    "recipeId": "classic-cheeseburger",
    "recipeTitle": "Classic Cheeseburger",
    "creator": "Renee Comet (photographer)",
    "license": "Public domain",
    "licenseUrl": null,
    "sourceFile": "Cheeseburger.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Cheeseburger.jpg"
  },
  {
    "recipeId": "southern-fried-chicken",
    "recipeTitle": "Southern Fried Chicken",
    "creator": "Evan-Amos",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "sourceFile": "Fried-Chicken-Set.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Fried-Chicken-Set.jpg"
  },
  {
    "recipeId": "bbq-pulled-pork",
    "recipeTitle": "BBQ Pulled Pork",
    "creator": "Thogru",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Pulled_pork_while_pulling.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Pulled_pork_while_pulling.JPG"
  },
  {
    "recipeId": "baked-macaroni-cheese",
    "recipeTitle": "Baked Macaroni and Cheese",
    "creator": "Texasfoodgawker",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Original_Mac_n_Cheese_.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Original_Mac_n_Cheese_.jpg"
  },
  {
    "recipeId": "chicken-pot-pie",
    "recipeTitle": "Chicken Pot Pie",
    "creator": "avlxyz at https://www.flickr.com/photos/avlxyz/",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "ChickenpotpieswholeFeb09.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:ChickenpotpieswholeFeb09.jpg"
  },
  {
    "recipeId": "new-england-clam-chowder",
    "recipeTitle": "New England Clam Chowder",
    "creator": "Jon Sullivan The original uploader was Y6y6y6 at English Wikipedia .",
    "license": "Public domain",
    "licenseUrl": null,
    "sourceFile": "Quail_07_bg_041506.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Quail_07_bg_041506.jpg"
  },
  {
    "recipeId": "beef-chili",
    "recipeTitle": "Classic Beef Chili",
    "creator": "Carstor",
    "license": "CC BY-SA 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.5",
    "sourceFile": "Bowl_of_chili.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Bowl_of_chili.jpg"
  },
  {
    "recipeId": "buttermilk-pancakes",
    "recipeTitle": "Buttermilk Pancakes",
    "creator": "Mae Mu",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "sourceFile": "Foodiesfeed.com_pouring-honey-on-pancakes-with-walnuts.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Foodiesfeed.com_pouring-honey-on-pancakes-with-walnuts.jpg"
  },
  {
    "recipeId": "buffalo-chicken-wings",
    "recipeTitle": "Buffalo Chicken Wings",
    "creator": "Clotee Pridgen Allochuku",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Buffalo_wings-01.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Buffalo_wings-01.jpg"
  },
  {
    "recipeId": "classic-meatloaf",
    "recipeTitle": "Classic Meatloaf",
    "creator": "Renee Comet (photographer)",
    "license": "Public domain",
    "licenseUrl": null,
    "sourceFile": "MeatloafWithSauce.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:MeatloafWithSauce.jpg"
  },
  {
    "recipeId": "cajun-jambalaya",
    "recipeTitle": "Cajun Jambalaya",
    "creator": "Amadscientist",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Homemade_Jambalaya.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Homemade_Jambalaya.JPG"
  },
  {
    "recipeId": "shrimp-and-grits",
    "recipeTitle": "Shrimp and Grits",
    "creator": "Jason Riedy",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Shrimp_and_grits_at_the_Green_Goddess.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Shrimp_and_grits_at_the_Green_Goddess.jpg"
  },
  {
    "recipeId": "canadian-poutine",
    "recipeTitle": "Canadian Poutine",
    "creator": "Arnold Gatilao from Oakland, CA, USA",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Georgie's Poutine - Double-fried Kennebec potatoes with Oakdale Cheese Company Cheese Curds and St Hubert poutine gravy -squeaky -curds -poutine -Oakland -popup (15228252746).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Georgie%27s_Poutine_-_Double-fried_Kennebec_potatoes_with_Oakdale_Cheese_Company_Cheese_Curds_and_St_Hubert_poutine_gravy_-squeaky_-curds_-poutine_-Oakland_-popup_(15228252746).jpg"
  },
  {
    "recipeId": "tourtiere",
    "recipeTitle": "Tourtière",
    "creator": "Dominic Genest",
    "license": "Public domain",
    "licenseUrl": null,
    "sourceFile": "Tourtiere_Fin.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Tourtiere_Fin.jpg"
  },
  {
    "recipeId": "hawaiian-loco-moco",
    "recipeTitle": "Hawaiian Loco Moco",
    "creator": "California Cow from Seattle, USA",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Loco_moco_(32605169782).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Loco_moco_(32605169782).jpg"
  },
  {
    "recipeId": "tacos-al-pastor",
    "recipeTitle": "Tacos al Pastor",
    "creator": "Matt Saunders",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "sourceFile": "Tacos-al-Pastor.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Tacos-al-Pastor.jpg"
  },
  {
    "recipeId": "chicken-enchiladas",
    "recipeTitle": "Chicken Enchiladas",
    "creator": "Jon Sullivan",
    "license": "Public domain",
    "licenseUrl": null,
    "sourceFile": "Enchilada_Rice_Beans.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Enchilada_Rice_Beans.jpg"
  },
  {
    "recipeId": "beef-birria",
    "recipeTitle": "Beef Birria",
    "creator": "Equipo 9mkt",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Plato de birria.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Plato_de_birria.jpg"
  },
  {
    "recipeId": "pozole-rojo",
    "recipeTitle": "Pozole Rojo",
    "creator": "Luisalvaz",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Pozole rojo.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Pozole_rojo.jpg"
  },
  {
    "recipeId": "chiles-rellenos",
    "recipeTitle": "Chiles Rellenos",
    "creator": "Skyler Lewis ( w:en:User:Double.reed )",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Chile_Rellenos.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Chile_Rellenos.jpg"
  },
  {
    "recipeId": "guacamole",
    "recipeTitle": "Classic Guacamole",
    "creator": "Nikodem Nijaki",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Guacamole_IMGP1271.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Guacamole_IMGP1271.jpg"
  },
  {
    "recipeId": "arepas-reina-pepiada",
    "recipeTitle": "Arepas Reina Pepiada",
    "creator": "Mitdralla",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Arepa-reina-pepiada-arepasdelgringo.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Arepa-reina-pepiada-arepasdelgringo.jpg"
  },
  {
    "recipeId": "colombian-sancocho",
    "recipeTitle": "Colombian Chicken Sancocho",
    "creator": "Daguerreroa",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Sancocho_de_espinazo_de_cerdo.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Sancocho_de_espinazo_de_cerdo.jpg"
  },
  {
    "recipeId": "brazilian-feijoada",
    "recipeTitle": "Brazilian Feijoada",
    "creator": "Gildemax",
    "license": "CC BY-SA 2.0 de",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/de/deed.en",
    "sourceFile": "Feijoada 2008.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Feijoada_2008.JPG"
  },
  {
    "recipeId": "brazilian-moqueca",
    "recipeTitle": "Brazilian Fish Moqueca",
    "creator": "BR",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Moqueca.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Moqueca.jpg"
  },
  {
    "recipeId": "argentine-beef-empanadas",
    "recipeTitle": "Argentine Beef Empanadas",
    "creator": "Tamorlan",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
    "sourceFile": "Tapa_de_empanadillitas.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Tapa_de_empanadillitas.JPG"
  },
  {
    "recipeId": "chimichurri-steak",
    "recipeTitle": "Argentine Chimichurri Steak",
    "creator": "Dominic Lockyer",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Steak with Chimichurri Sauce (13316528445).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Steak_with_Chimichurri_Sauce_(13316528445).jpg"
  },
  {
    "recipeId": "peruvian-lomo-saltado",
    "recipeTitle": "Peruvian Lomo Saltado",
    "creator": "Chasqui (Luis Tamayo)",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Lomo_Saltado_-_Lima,_Peru_Miraflores_(Tiendecita_Blanca).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Lomo_Saltado_-_Lima,_Peru_Miraflores_(Tiendecita_Blanca).jpg"
  },
  {
    "recipeId": "aji-de-gallina",
    "recipeTitle": "Ají de Gallina",
    "creator": "Feralbt",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Ají_de_gallina.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Aj%C3%AD_de_gallina.jpg"
  },
  {
    "recipeId": "classic-ceviche",
    "recipeTitle": "Classic Peruvian Ceviche",
    "creator": "Picanteria karol",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Cebiche_de_corvina.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Cebiche_de_corvina.JPG"
  },
  {
    "recipeId": "cuban-ropa-vieja",
    "recipeTitle": "Cuban Ropa Vieja",
    "creator": "Marc Averette",
    "license": "Public domain",
    "licenseUrl": null,
    "sourceFile": "Cubanfood.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Cubanfood.jpg"
  },
  {
    "recipeId": "cuban-black-beans-rice",
    "recipeTitle": "Cuban Black Beans and Rice",
    "creator": "Sarang",
    "license": "Public domain",
    "licenseUrl": null,
    "sourceFile": "Ropa_viecha_2.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Ropa_viecha_2.jpg"
  },
  {
    "recipeId": "jamaican-jerk-chicken",
    "recipeTitle": "Jamaican Jerk Chicken",
    "creator": "OUTography.com from Gilbert, AZ, USA",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "BBQJerk_Chicken.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:BBQJerk_Chicken.jpg"
  },
  {
    "recipeId": "trinidadian-chickpea-doubles",
    "recipeTitle": "Trinidadian Chickpea Doubles",
    "creator": "Grueslayer",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "FOOD_Doubles_2.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:FOOD_Doubles_2.jpg"
  },
  {
    "recipeId": "puerto-rican-arroz-con-gandules",
    "recipeTitle": "Puerto Rican Arroz con Gandules",
    "creator": "Portorricensis",
    "license": "Public domain",
    "licenseUrl": null,
    "sourceFile": "Arrozcongandules2.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Arrozcongandules2.jpg"
  },
  {
    "recipeId": "margherita-pizza",
    "recipeTitle": "Margherita Pizza",
    "creator": "stu_spivack",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Pizza_Margherita_stu_spivack.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Pizza_Margherita_stu_spivack.jpg"
  },
  {
    "recipeId": "spaghetti-carbonara",
    "recipeTitle": "Spaghetti Carbonara",
    "creator": "Javier Somoza",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Espaguetis_carbonara.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Espaguetis_carbonara.jpg"
  },
  {
    "recipeId": "lasagna-bolognese",
    "recipeTitle": "Lasagna Bolognese",
    "creator": "lydiajoy1",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Gluten free lasagna bolognese.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Gluten_free_lasagna_bolognese.jpg"
  },
  {
    "recipeId": "mushroom-risotto",
    "recipeTitle": "Mushroom Risotto",
    "creator": "Alpha from Melbourne, Australia",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Risotto of leek, mushroom, pea, spinach - Relish Food Store AUD14 (4139673555).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Risotto_of_leek,_mushroom,_pea,_spinach_-_Relish_Food_Store_AUD14_(4139673555).jpg"
  },
  {
    "recipeId": "eggplant-parmigiana",
    "recipeTitle": "Eggplant Parmigiana",
    "creator": "Schellenberg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Parmigiana_di_melanzane.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Parmigiana_di_melanzane.jpg"
  },
  {
    "recipeId": "gnocchi-pomodoro",
    "recipeTitle": "Gnocchi al Pomodoro",
    "creator": "BrokenSphere",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Gnocchi with beef and tomato sauce.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Gnocchi_with_beef_and_tomato_sauce.JPG"
  },
  {
    "recipeId": "pesto-genovese-pasta",
    "recipeTitle": "Pasta al Pesto Genovese",
    "creator": "slgckgc",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Pasta al Pesto in Florence, Italy (47909905101).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Pasta_al_Pesto_in_Florence,_Italy_(47909905101).jpg"
  },
  {
    "recipeId": "coq-au-vin",
    "recipeTitle": "Coq au Vin",
    "creator": "Beck from East Midlands, United Kingdon",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Gourmet_coq_au_vin.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Gourmet_coq_au_vin.jpg"
  },
  {
    "recipeId": "beef-bourguignon",
    "recipeTitle": "Beef Bourguignon",
    "creator": "Slayschips",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Beef_bourguignon_NYT.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Beef_bourguignon_NYT.jpg"
  },
  {
    "recipeId": "ratatouille",
    "recipeTitle": "Provençal Ratatouille",
    "creator": "Marcus Guimarães",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Ratatouille.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Ratatouille.jpg"
  },
  {
    "recipeId": "quiche-lorraine",
    "recipeTitle": "Quiche Lorraine",
    "creator": "Donna Alvita",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Quiche_de_Lorraine.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Quiche_de_Lorraine.jpg"
  },
  {
    "recipeId": "french-onion-soup",
    "recipeTitle": "French Onion Soup",
    "creator": "Ludovic Péron",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Soupe_à_l'oignon.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Soupe_%C3%A0_l%27oignon.jpg"
  },
  {
    "recipeId": "spanish-paella",
    "recipeTitle": "Spanish Seafood Paella",
    "creator": "Jan Harenburg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "01_Paella_Valenciana_original.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:01_Paella_Valenciana_original.jpg"
  },
  {
    "recipeId": "tortilla-espanola",
    "recipeTitle": "Tortilla Española",
    "creator": "Kent Wang",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Tortilla_de_patata_-_San_Sebastián.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Tortilla_de_patata_-_San_Sebasti%C3%A1n.jpg"
  },
  {
    "recipeId": "patatas-bravas",
    "recipeTitle": "Patatas Bravas",
    "creator": "Krista",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Patatas_bravas_madrid.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Patatas_bravas_madrid.jpg"
  },
  {
    "recipeId": "bacalhau-a-bras",
    "recipeTitle": "Bacalhau à Brás",
    "creator": "Fpenteado at en.wikipedia",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Bacalhau_a_Bras.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Bacalhau_a_Bras.jpg"
  },
  {
    "recipeId": "caldo-verde",
    "recipeTitle": "Portuguese Caldo Verde",
    "creator": "Mateus Hidalgo",
    "license": "CC BY-SA 2.5 br",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/br/deed.en",
    "sourceFile": "Caldo verde.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Caldo_verde.jpg"
  },
  {
    "recipeId": "greek-moussaka",
    "recipeTitle": "Greek Moussaka",
    "creator": "Robert Kindermann aka RobertK",
    "license": "CC BY-SA 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.5",
    "sourceFile": "MussakasMeMelitsanesKePatates01.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:MussakasMeMelitsanesKePatates01.JPG"
  },
  {
    "recipeId": "chicken-souvlaki",
    "recipeTitle": "Greek Chicken Souvlaki",
    "creator": "Leeturtle",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Greek chicken souvlaki merida.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Greek_chicken_souvlaki_merida.jpg"
  },
  {
    "recipeId": "spanakopita",
    "recipeTitle": "Greek Spanakopita",
    "creator": "Andy Li",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "sourceFile": "Spanakopita - Kouzina 2025-01-27.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Spanakopita_-_Kouzina_2025-01-27.jpg"
  },
  {
    "recipeId": "shepherds-pie",
    "recipeTitle": "Shepherd’s Pie",
    "creator": "Oxfordian Kissuth",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Homerton_College_-_Shepherd's_pie_(cropped).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Homerton_College_-_Shepherd%27s_pie_(cropped).jpg"
  },
  {
    "recipeId": "fish-and-chips",
    "recipeTitle": "British Fish and Chips",
    "creator": "Daniel Case",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Plate of fish and chips at the Barbican foodhall.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Plate_of_fish_and_chips_at_the_Barbican_foodhall.jpg"
  },
  {
    "recipeId": "irish-beef-stew",
    "recipeTitle": "Irish Beef Stew",
    "creator": "A Healthier Michigan from Detroit, United States",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Irish Beef Stew (34046928633).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Irish_Beef_Stew_(34046928633).jpg"
  },
  {
    "recipeId": "german-sauerbraten",
    "recipeTitle": "German Sauerbraten",
    "creator": "Ulrich van Stipriaan",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "sourceFile": "Sauerbraten-mariniert.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Sauerbraten-mariniert.jpg"
  },
  {
    "recipeId": "wiener-schnitzel",
    "recipeTitle": "Wiener Schnitzel",
    "creator": "Kobako",
    "license": "CC BY-SA 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.5",
    "sourceFile": "Wiener-Schnitzel02.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Wiener-Schnitzel02.jpg"
  },
  {
    "recipeId": "hungarian-goulash",
    "recipeTitle": "Hungarian Goulash",
    "creator": "Lily15",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "sourceFile": "Gulyas080.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Gulyas080.jpg"
  },
  {
    "recipeId": "polish-pierogi",
    "recipeTitle": "Polish Potato-Cheese Pierogi",
    "creator": "Adam Sulich",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Pierogi ruskie ze skwarkami na stole.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Pierogi_ruskie_ze_skwarkami_na_stole.jpg"
  },
  {
    "recipeId": "swedish-meatballs",
    "recipeTitle": "Swedish Meatballs",
    "creator": "Number55",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Kottbullar with sauce.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Kottbullar_with_sauce.jpg"
  },
  {
    "recipeId": "ukrainian-borscht",
    "recipeTitle": "Ukrainian Borscht",
    "creator": "Tiia Monto",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Borscht soup.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Borscht_soup.jpg"
  },
  {
    "recipeId": "swiss-cheese-fondue",
    "recipeTitle": "Swiss Cheese Fondue",
    "creator": "Juliano Mendes",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Fondue_dish.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Fondue_dish.jpg"
  },
  {
    "recipeId": "hummus",
    "recipeTitle": "Classic Hummus",
    "creator": "Carole Marxer",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Hummus in Syrian restaurant.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Hummus_in_Syrian_restaurant.jpg"
  },
  {
    "recipeId": "falafel",
    "recipeTitle": "Crispy Falafel",
    "creator": "Alper Çuğun",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Crispy Falafel.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Crispy_Falafel.jpg"
  },
  {
    "recipeId": "shakshuka",
    "recipeTitle": "Shakshuka",
    "creator": "Calliopejen1",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Shakshuka_by_Calliopejen1.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Shakshuka_by_Calliopejen1.jpg"
  },
  {
    "recipeId": "chicken-shawarma",
    "recipeTitle": "Chicken Shawarma",
    "creator": "Vis M",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Shawarma_2.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Shawarma_2.jpg"
  },
  {
    "recipeId": "kofta-kebabs",
    "recipeTitle": "Kofta Kebabs",
    "creator": "Strawberrypotato",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "sourceFile": "Grilled Kefta Skewers.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Grilled_Kefta_Skewers.jpg"
  },
  {
    "recipeId": "lebanese-tabbouleh",
    "recipeTitle": "Lebanese Tabbouleh",
    "creator": "Miansari66",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "sourceFile": "Tabouleh_1.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Tabouleh_1.JPG"
  },
  {
    "recipeId": "fattoush",
    "recipeTitle": "Levantine Fattoush",
    "creator": "Unknown creator",
    "license": "Public domain",
    "licenseUrl": null,
    "sourceFile": "Fattoush.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Fattoush.JPG"
  },
  {
    "recipeId": "mujadara",
    "recipeTitle": "Mujadara",
    "creator": "HaJunkiyada",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Liat Portal for Foodie Disorder - Mujaddara.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Liat_Portal_for_Foodie_Disorder_-_Mujaddara.jpg"
  },
  {
    "recipeId": "turkish-menemen",
    "recipeTitle": "Turkish Menemen",
    "creator": "E4024",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Cooking a menemen.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Cooking_a_menemen.jpg"
  },
  {
    "recipeId": "turkish-lahmacun",
    "recipeTitle": "Turkish Lahmacun",
    "creator": "E4024",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Lahmacunumsu.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Lahmacunumsu.jpg"
  },
  {
    "recipeId": "imam-bayildi",
    "recipeTitle": "İmam Bayıldı",
    "creator": "AlexanderVanLoon",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "İmam_bayıldı_AvL.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:%C4%B0mam_bay%C4%B1ld%C4%B1_AvL.JPG"
  },
  {
    "recipeId": "persian-ghormeh-sabzi",
    "recipeTitle": "Persian Ghormeh Sabzi",
    "creator": "the foodhoe",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Tahdig with ghormeh sabzi.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Tahdig_with_ghormeh_sabzi.jpg"
  },
  {
    "recipeId": "chicken-fesenjan",
    "recipeTitle": "Persian Chicken Fesenjan",
    "creator": "stringparts",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Khoresht-e_fesenjan.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Khoresht-e_fesenjan.jpg"
  },
  {
    "recipeId": "moroccan-chicken-tagine",
    "recipeTitle": "Moroccan Chicken Tagine",
    "creator": "Isma Morocco",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Chicken wings.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Chicken_wings.jpg"
  },
  {
    "recipeId": "egyptian-koshari",
    "recipeTitle": "Egyptian Koshari",
    "creator": "Basma",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Egyptian Koshari.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Egyptian_Koshari.jpg"
  },
  {
    "recipeId": "nigerian-jollof-rice",
    "recipeTitle": "Nigerian Jollof Rice",
    "creator": "Noahalorwu",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Jollof_Rice_with_Stew.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Jollof_Rice_with_Stew.jpg"
  },
  {
    "recipeId": "egusi-soup",
    "recipeTitle": "Nigerian Egusi Soup",
    "creator": "Drkevwe",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Egusi and bitter leaf soup..jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Egusi_and_bitter_leaf_soup..jpg"
  },
  {
    "recipeId": "chicken-suya",
    "recipeTitle": "Nigerian Chicken Suya",
    "creator": "WhisperToMe",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "sourceFile": "SuyavarietiesTX.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:SuyavarietiesTX.JPG"
  },
  {
    "recipeId": "ghanaian-red-red",
    "recipeTitle": "Ghanaian Red Red",
    "creator": "sshreeves",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Ghanaian Red-Red cuisine dish food.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Ghanaian_Red-Red_cuisine_dish_food.jpg"
  },
  {
    "recipeId": "west-african-groundnut-stew",
    "recipeTitle": "West African Groundnut Stew",
    "creator": "Marshiayers",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "sourceFile": "Mafe.malien.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Mafe.malien.jpg"
  },
  {
    "recipeId": "senegalese-chicken-yassa",
    "recipeTitle": "Senegalese Chicken Yassa",
    "creator": "Kinesira",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Senegalese Yassa.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Senegalese_Yassa.JPG"
  },
  {
    "recipeId": "ethiopian-doro-wat",
    "recipeTitle": "Ethiopian Doro Wat",
    "creator": "stu_spivack",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Ethiopian wat.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Ethiopian_wat.jpg"
  },
  {
    "recipeId": "ethiopian-misir-wat",
    "recipeTitle": "Ethiopian Misir Wat",
    "creator": "Omnipc",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "sourceFile": "Misir Wat in Pot.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Misir_Wat_in_Pot.jpg"
  },
  {
    "recipeId": "south-african-bobotie",
    "recipeTitle": "South African Bobotie",
    "creator": "Olga Ernst",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Bobotie,_South_African_dish.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Bobotie,_South_African_dish.jpg"
  },
  {
    "recipeId": "durban-bunny-chow",
    "recipeTitle": "Durban Bunny Chow",
    "creator": "Robert Rutherford",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Durban Bunny Chow.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Durban_Bunny_Chow.jpg"
  },
  {
    "recipeId": "butter-chicken",
    "recipeTitle": "Butter Chicken",
    "creator": "Joshua",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Butter Chicken and Naan.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Butter_Chicken_and_Naan.jpg"
  },
  {
    "recipeId": "chicken-tikka-masala",
    "recipeTitle": "Chicken Tikka Masala",
    "creator": "Michael Hays",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Chicken_tikka_masala_(cropped).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Chicken_tikka_masala_(cropped).jpg"
  },
  {
    "recipeId": "palak-paneer",
    "recipeTitle": "Palak Paneer",
    "creator": "Lopanayak",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Palakpaneer_Rayagada_Odisha_0009.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Palakpaneer_Rayagada_Odisha_0009.jpg"
  },
  {
    "recipeId": "chana-masala",
    "recipeTitle": "Chana Masala",
    "creator": "Simon Law (sfllaw) from Montréal , QC , Canada",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Chana_masala.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Chana_masala.jpg"
  },
  {
    "recipeId": "dal-tadka",
    "recipeTitle": "Dal Tadka",
    "creator": "Southofindia",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Tadka Dal.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Tadka_Dal.jpg"
  },
  {
    "recipeId": "aloo-gobi",
    "recipeTitle": "Aloo Gobi",
    "creator": "Sapanabehl",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Aloo_Ghobi.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Aloo_Ghobi.jpg"
  },
  {
    "recipeId": "vegetable-biryani",
    "recipeTitle": "Vegetable Biryani",
    "creator": "Turbo1232112321",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Vegetable biryani 03.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Vegetable_biryani_03.JPG"
  },
  {
    "recipeId": "chicken-biryani",
    "recipeTitle": "Chicken Biryani",
    "creator": "Mahi Tatavarty",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "\"Hyderabadi_Dum_Biryani\".jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:%22Hyderabadi_Dum_Biryani%22.jpg"
  },
  {
    "recipeId": "rogan-josh",
    "recipeTitle": "Kashmiri Rogan Josh",
    "creator": "Spice Eats",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
    "sourceFile": "Rogan_Josh_Kashmiri.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Rogan_Josh_Kashmiri.jpg"
  },
  {
    "recipeId": "goan-fish-curry",
    "recipeTitle": "Goan Fish Curry",
    "creator": "goanfishcurryrice2",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Goan Mackerel Fish Curry Plate.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Goan_Mackerel_Fish_Curry_Plate.jpg"
  },
  {
    "recipeId": "masala-dosa",
    "recipeTitle": "Masala Dosa",
    "creator": "Yakshitha",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Masala_Dosa_2023.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Masala_Dosa_2023.jpg"
  },
  {
    "recipeId": "vegetable-samosas",
    "recipeTitle": "Vegetable Samosas",
    "creator": "kennejima",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Samosa Factory.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Samosa_Factory.jpg"
  },
  {
    "recipeId": "tandoori-chicken",
    "recipeTitle": "Tandoori Chicken",
    "creator": "kspoddar",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Chickentandoori.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Chickentandoori.jpg"
  },
  {
    "recipeId": "pakistani-chicken-karahi",
    "recipeTitle": "Pakistani Chicken Karahi",
    "creator": "Miansari66",
    "license": "Public domain",
    "licenseUrl": null,
    "sourceFile": "Punjabi_Chicken_Karahi.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Punjabi_Chicken_Karahi.JPG"
  },
  {
    "recipeId": "nepalese-momos",
    "recipeTitle": "Nepalese Chicken Momos",
    "creator": "Gaurav Dhwaj Khadka",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Steam Chicken Momos.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Steam_Chicken_Momos.jpg"
  },
  {
    "recipeId": "kung-pao-chicken",
    "recipeTitle": "Kung Pao Chicken",
    "creator": "Steven G. Johnson",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Kung-pao-shanghai.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Kung-pao-shanghai.jpg"
  },
  {
    "recipeId": "mapo-tofu",
    "recipeTitle": "Mapo Tofu",
    "creator": "ZhengZhou",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Chen_Mapo_Tofu.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Chen_Mapo_Tofu.jpg"
  },
  {
    "recipeId": "sweet-sour-pork",
    "recipeTitle": "Sweet and Sour Pork",
    "creator": "ProjectManhattan",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Sweet_and_sour_pork.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Sweet_and_sour_pork.jpg"
  },
  {
    "recipeId": "beef-broccoli",
    "recipeTitle": "Beef and Broccoli",
    "creator": "Joy",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Beef_and_broccoli_stir_fry.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Beef_and_broccoli_stir_fry.jpg"
  },
  {
    "recipeId": "char-siu",
    "recipeTitle": "Cantonese Char Siu",
    "creator": "avlxyz",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Char siu ribs by avlxyz.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Char_siu_ribs_by_avlxyz.jpg"
  },
  {
    "recipeId": "dan-dan-noodles",
    "recipeTitle": "Dan Dan Noodles",
    "creator": "Steven G. Johnson",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Dan-dan_noodles,_Shanghai.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Dan-dan_noodles,_Shanghai.jpg"
  },
  {
    "recipeId": "scallion-pancakes",
    "recipeTitle": "Chinese Scallion Pancakes",
    "creator": "Fumikas Sagisavas",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "sourceFile": "Scallion pancakes.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Scallion_pancakes.jpg"
  },
  {
    "recipeId": "yangzhou-fried-rice",
    "recipeTitle": "Yangzhou Fried Rice",
    "creator": "stu_spivack from C & Y Chinese Restaurant in Cleveland's Chinatown, Ohio",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Chinese_fried_rice_by_stu_spivack_in_Cleveland,_OH.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Chinese_fried_rice_by_stu_spivack_in_Cleveland,_OH.jpg"
  },
  {
    "recipeId": "pork-dumplings",
    "recipeTitle": "Chinese Pork Dumplings",
    "creator": "Yeepunchmen",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "台灣南投草屯水餃Nantou,_Taiwan_Caotun_dumplings.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:%E5%8F%B0%E7%81%A3%E5%8D%97%E6%8A%95%E8%8D%89%E5%B1%AF%E6%B0%B4%E9%A4%83Nantou,_Taiwan_Caotun_dumplings.jpg"
  },
  {
    "recipeId": "chicken-teriyaki",
    "recipeTitle": "Chicken Teriyaki",
    "creator": "abex from Cafe restaurant \"A974 GARDEN\" in Tokyo Midtown located in Akasaka, Minato, Tokyo",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Chicken teriyaki with rice by abex in Akasaka, Tokyo.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Chicken_teriyaki_with_rice_by_abex_in_Akasaka,_Tokyo.jpg"
  },
  {
    "recipeId": "shoyu-ramen",
    "recipeTitle": "Shoyu Ramen",
    "creator": "毒島みるく",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "sourceFile": "Yamaokaya Shoyu-ramen.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Yamaokaya_Shoyu-ramen.jpg"
  },
  {
    "recipeId": "tonkatsu",
    "recipeTitle": "Japanese Tonkatsu",
    "creator": "en:User:Kanzelsberger , uploaded to Commons by Nihonjoe",
    "license": "Public domain",
    "licenseUrl": null,
    "sourceFile": "Japanese tonkatsu.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Japanese_tonkatsu.jpg"
  },
  {
    "recipeId": "beef-gyudon",
    "recipeTitle": "Japanese Beef Gyudon",
    "creator": "Calgary Reviews",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Beef Bowl, Gyūdon.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Beef_Bowl,_Gy%C5%ABdon.jpg"
  },
  {
    "recipeId": "okonomiyaki",
    "recipeTitle": "Osaka Okonomiyaki",
    "creator": "MR+G from Osaka",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Yakisoba and okonomiyaki by MR+G in Osaka.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Yakisoba_and_okonomiyaki_by_MR%2BG_in_Osaka.jpg"
  },
  {
    "recipeId": "japanese-curry",
    "recipeTitle": "Japanese Beef Curry",
    "creator": "F ASTILY",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Japanese curry rice 1 2021-11-28.jpeg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Japanese_curry_rice_1_2021-11-28.jpeg"
  },
  {
    "recipeId": "korean-bibimbap",
    "recipeTitle": "Korean Bibimbap",
    "creator": "Peachyeung316",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Korean bibimbap at Food Court TST.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Korean_bibimbap_at_Food_Court_TST.jpg"
  },
  {
    "recipeId": "korean-bulgogi",
    "recipeTitle": "Korean Beef Bulgogi",
    "creator": "Chloe Lim from Seoul, South Korea",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Korean marinated beef -Bulgogi- (8634652350).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Korean_marinated_beef_-Bulgogi-_(8634652350).jpg"
  },
  {
    "recipeId": "kimchi-jjigae",
    "recipeTitle": "Kimchi Jjigae",
    "creator": "by avlxyz",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Korean.cuisine-Kimchi jjigae-01.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Korean.cuisine-Kimchi_jjigae-01.jpg"
  },
  {
    "recipeId": "pad-thai",
    "recipeTitle": "Pad Thai",
    "creator": "Takeaway",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Phat_Thai_kung_Chang_Khien_street_stall.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Phat_Thai_kung_Chang_Khien_street_stall.jpg"
  },
  {
    "recipeId": "thai-green-curry",
    "recipeTitle": "Thai Green Curry",
    "creator": "Takeaway",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Thai_green_chicken_curry_and_roti.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Thai_green_chicken_curry_and_roti.jpg"
  },
  {
    "recipeId": "tom-yum-goong",
    "recipeTitle": "Tom Yum Goong",
    "creator": "Takeaway",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Tom_yam_kung_maenam.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Tom_yam_kung_maenam.jpg"
  },
  {
    "recipeId": "thai-basil-chicken",
    "recipeTitle": "Thai Basil Chicken",
    "creator": "Iudexvivorum",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "sourceFile": "Basil_fried_crispy_pork_with_rice_-_Chiang_Mai_-_2017-07-11_(002).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Basil_fried_crispy_pork_with_rice_-_Chiang_Mai_-_2017-07-11_(002).jpg"
  },
  {
    "recipeId": "mango-sticky-rice",
    "recipeTitle": "Mango Sticky Rice",
    "creator": "Dennis Wong from Hong Kong, Hong Kong",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Mango_sticy_rice_(3859549574).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Mango_sticy_rice_(3859549574).jpg"
  },
  {
    "recipeId": "vietnamese-pho",
    "recipeTitle": "Vietnamese Beef Phở",
    "creator": "SerraKnightz",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "sourceFile": "Bowl_of_Meatball_pho.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Bowl_of_Meatball_pho.jpg"
  },
  {
    "recipeId": "banh-mi",
    "recipeTitle": "Vietnamese Bánh Mì",
    "creator": "Jimmy Chen",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Vietnamese Bánh mì (Banh Mi) Sandwich.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Vietnamese_B%C3%A1nh_m%C3%AC_(Banh_Mi)_Sandwich.jpg"
  },
  {
    "recipeId": "bun-cha",
    "recipeTitle": "Vietnamese Bún Chả",
    "creator": "stuart_spivack",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Bún chả Vietnamese food.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:B%C3%BAn_ch%E1%BA%A3_Vietnamese_food.jpg"
  },
  {
    "recipeId": "fresh-spring-rolls",
    "recipeTitle": "Vietnamese Fresh Spring Rolls",
    "creator": "pelican from Tokyo, Japan",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Homemade_spring_rolls_(7010969349).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Homemade_spring_rolls_(7010969349).jpg"
  },
  {
    "recipeId": "nasi-goreng",
    "recipeTitle": "Indonesian Nasi Goreng",
    "creator": "NikolasKHF",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Nasi goreng kambing.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Nasi_goreng_kambing.jpg"
  },
  {
    "recipeId": "beef-rendang",
    "recipeTitle": "Beef Rendang",
    "creator": "Alpha from Melbourne, Australia",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Mutton Curry, Beef Rendang, Eggplant Masala, Vegetable Curry with rice - Rich Maha AUD9 (4408679568).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Mutton_Curry,_Beef_Rendang,_Eggplant_Masala,_Vegetable_Curry_with_rice_-_Rich_Maha_AUD9_(4408679568).jpg"
  },
  {
    "recipeId": "chicken-satay",
    "recipeTitle": "Chicken Satay",
    "creator": "Gunawan Kartapranata",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Sate_Udang.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Sate_Udang.JPG"
  },
  {
    "recipeId": "gado-gado",
    "recipeTitle": "Indonesian Gado-Gado",
    "creator": "Timothy A. Gonsalves",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Gado Gado PTG Gourmet IITMandi Nov17 D72 3256.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Gado_Gado_PTG_Gourmet_IITMandi_Nov17_D72_3256.jpg"
  },
  {
    "recipeId": "malaysian-laksa",
    "recipeTitle": "Malaysian Curry Laksa",
    "creator": "Giddy98",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Nyonya_Laksa.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Nyonya_Laksa.jpg"
  },
  {
    "recipeId": "hainanese-chicken-rice",
    "recipeTitle": "Hainanese Chicken Rice",
    "creator": "No machine-readable author provided. Terence assumed (based on copyright claims).",
    "license": "CC BY 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
    "sourceFile": "Hainanese_Chicken_Rice.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Hainanese_Chicken_Rice.jpg"
  },
  {
    "recipeId": "filipino-chicken-adobo",
    "recipeTitle": "Filipino Chicken Adobo",
    "creator": "Obsidian Soul",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Filipino Chicken Adobo 1.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Filipino_Chicken_Adobo_1.jpg"
  },
  {
    "recipeId": "filipino-pancit",
    "recipeTitle": "Filipino Pancit Bihon",
    "creator": "Obsidian Soul",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "sourceFile": "Pancit bihon (Filipino rice noodles).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Pancit_bihon_(Filipino_rice_noodles).jpg"
  },
  {
    "recipeId": "australian-meat-pie",
    "recipeTitle": "Australian Meat Pie",
    "creator": "Finbar.concaig",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Aussie meat pie.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Aussie_meat_pie.jpg"
  },
  {
    "recipeId": "australian-chicken-parmigiana",
    "recipeTitle": "Australian Chicken Parmigiana",
    "creator": "Tristan Kenney",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceFile": "Chicken parmigiana.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Chicken_parmigiana.jpg"
  },
  {
    "recipeId": "pavlova",
    "recipeTitle": "Pavlova",
    "creator": "Hazel Fowler",
    "license": "Public domain",
    "licenseUrl": null,
    "sourceFile": "Pavlova_dessert.JPG",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Pavlova_dessert.JPG"
  },
  {
    "recipeId": "new-zealand-lamb-roast",
    "recipeTitle": "New Zealand Lamb Roast",
    "creator": "Daderot",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "sourceFile": "Lamb loin, roasted root vegetables, pea puree, salsa verde, thyme jus - Dunedin, New Zealand.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Lamb_loin,_roasted_root_vegetables,_pea_puree,_salsa_verde,_thyme_jus_-_Dunedin,_New_Zealand.jpg"
  },
  {
    "recipeId": "maori-boil-up",
    "recipeTitle": "Māori Boil-Up",
    "creator": "Matyas Havel",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceFile": "Maori_boil_up.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Maori_boil_up.jpg"
  },
  {
    "recipeId": "georgian-khachapuri",
    "recipeTitle": "Georgian Adjarian Khachapuri",
    "creator": "sunriseOdyssey",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Adjarian Khachapuri (4).jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Adjarian_Khachapuri_(4).jpg"
  },
  {
    "recipeId": "georgian-khinkali",
    "recipeTitle": "Georgian Khinkali",
    "creator": "Sandra C from Canada",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceFile": "Khinkali,_Restaurant_Aragvi.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Khinkali,_Restaurant_Aragvi.jpg"
  },
  {
    "recipeId": "uzbek-plov",
    "recipeTitle": "Uzbek Plov",
    "creator": "Ji-Elle",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Urazmat-Plov.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Urazmat-Plov.jpg"
  },
  {
    "recipeId": "kazakh-beshbarmak",
    "recipeTitle": "Kazakh Beshbarmak",
    "creator": "Igors Jefimovs",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
    "sourceFile": "Kazakh beshbarmak.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Kazakh_beshbarmak.jpg"
  },
  {
    "recipeId": "armenian-khorovats",
    "recipeTitle": "Armenian Khorovats",
    "creator": "Armineaghayan",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceFile": "Armenian khorovats barbecue on grill թ.jpg",
    "sourceFileUrl": "https://commons.wikimedia.org/wiki/File:Armenian_khorovats_barbecue_on_grill_%D5%A9.jpg"
  }
];

export const recipePhotoCreditById = Object.fromEntries(
  recipePhotoCredits.map((credit) => [credit.recipeId, credit]),
) as Record<string, RecipePhotoCredit>;


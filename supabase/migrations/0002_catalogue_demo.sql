-- Contenu de DÉMONSTRATION (à valider par l'agence). N'écrase rien : les lignes existantes sont conservées.
begin;

insert into public.destinations (slug, name, category, area, short_description, description, latitude, longitude, duration, tips, outside_menabe, published) values
  ('allee-des-baobabs', 'Allée des Baobabs', 'Paysage', 'Près de Morondava', 'La piste de terre bordée de géants, au plus beau quand le jour baisse.', 'Au nord-est de Morondava, des baobabs de Grandidier encadrent une piste de latérite empruntée chaque jour par les charrettes à zébus. Le site est protégé en tant que monument naturel.', -20.2508, 44.4183, 'Demi-journée', array['Prévoir d’arriver avant le coucher du soleil.', 'Rester sur la piste pour préserver les racines.'], false, true),
  ('kirindy', 'Forêt de Kirindy', 'Faune', 'Au nord de Morondava', 'Forêt sèche, lémuriens et, avec de la chance, le fossa.', 'Kirindy est l’une des forêts sèches de l’ouest malgache les plus connues pour l’observation de la faune : sifakas de Verreaux, lémuriens nocturnes et fossa. Les observations dépendent de la saison et ne sont jamais garanties.', -20.07, 44.67, '1 à 2 jours', array['Chaussures fermées et lampe frontale.', 'La visite se fait avec un guide.'], false, true),
  ('morondava', 'Morondava', 'Littoral', 'Chef-lieu du Menabe', 'Porte d’entrée du Menabe, entre plage, pirogues et mangrove.', 'La ville est le point de départ naturel des excursions de la région. Au bord du canal du Mozambique, les pirogues à balancier et les chenaux de mangrove rythment la journée.', -20.2889, 44.3167, '1 à 2 jours', array['Protection solaire indispensable.', 'Demander l’accord avant de photographier les habitants.'], false, true),
  ('belo-sur-mer', 'Belo-sur-Mer', 'Littoral', 'Au sud de Morondava', 'Village côtier réputé pour ses chantiers de boutres en bois.', 'Au sud de Morondava, Belo-sur-Mer est connu pour la construction artisanale de boutres. L’accès dépend fortement de la saison et de l’état des pistes ou de la mer.', -20.73, 44, '2 jours et plus', array['Vérifier l’accessibilité pendant la saison des pluies.'], false, true),
  ('tsiribihina', 'Fleuve Tsiribihina', 'Fleuve', 'Nord du Menabe', 'Descente au fil de l’eau, bivouacs et villages riverains.', 'La descente de la Tsiribihina est un voyage lent, en pirogue ou en bateau, à travers les paysages de l’ouest. La navigabilité varie selon la saison.', -19.7, 44.55, '2 à 4 jours', array['Prévoir de l’eau, un sac étanche et une moustiquaire.'], false, true),
  ('tsingy-de-bemaraha', 'Tsingy de Bemaraha', 'Hors Menabe', 'Région Melaky', 'Excursion hors Menabe : une cathédrale d’aiguilles calcaires.', 'Les Tsingy de Bemaraha se trouvent dans la région Melaky, et non dans le Menabe. Ce site inscrit au patrimoine mondial se parcourt avec un guide, sur des circuits parfois équipés de passerelles.', -19.14, 44.81, '2 à 3 jours', array['Bonne condition physique conseillée.', 'Accès saisonnier : à confirmer avant de partir.'], true, true)
on conflict (slug) do nothing;

insert into public.circuits (slug, name, summary, program, published) values
  ('baobabs-et-lagune', 'Baobabs & mangrove', 'L’essentiel de Morondava, sans courir.', '[{"title":"Arrivée à Morondava","text":"Installation et sortie en pirogue dans la mangrove."},{"title":"L’Allée des Baobabs","text":"Matinée libre, puis coucher de soleil sur l’allée."}]'::jsonb, true),
  ('foret-vivante', 'La forêt vivante', 'Baobabs et faune de Kirindy, de jour comme de nuit.', '[{"title":"Morondava","text":"Accueil et découverte du bord de mer."},{"title":"Vers Kirindy","text":"Halte à l’allée, puis marche nocturne en forêt."},{"title":"Matin en forêt","text":"Observation de la faune et retour au coucher du soleil."}]'::jsonb, true),
  ('fleuve-et-tsingy', 'Fleuve & Tsingy', 'La grande aventure de l’ouest, avec une excursion en région Melaky.', '[{"title":"Embarquement","text":"Départ sur la Tsiribihina et premier bivouac."},{"title":"Au fil du fleuve","text":"Navigation et villages riverains."},{"title":"Route des Tsingy","text":"Sortie du Menabe vers la région Melaky."},{"title":"Tsingy de Bemaraha","text":"Journée de randonnée accompagnée."},{"title":"Retour par les baobabs","text":"Arrivée à Morondava en fin de journée."}]'::jsonb, true)
on conflict (slug) do nothing;

insert into public.circuit_destinations (circuit_id, destination_id, position)
select c.id, d.id, v.position from (values
  ('baobabs-et-lagune', 'morondava', 1),
  ('baobabs-et-lagune', 'allee-des-baobabs', 2),
  ('foret-vivante', 'morondava', 1),
  ('foret-vivante', 'allee-des-baobabs', 2),
  ('foret-vivante', 'kirindy', 3),
  ('fleuve-et-tsingy', 'tsiribihina', 1),
  ('fleuve-et-tsingy', 'tsingy-de-bemaraha', 2),
  ('fleuve-et-tsingy', 'allee-des-baobabs', 3)
) as v(circuit_slug, destination_slug, position)
join public.circuits c on c.slug = v.circuit_slug
join public.destinations d on d.slug = v.destination_slug
on conflict do nothing;

commit;

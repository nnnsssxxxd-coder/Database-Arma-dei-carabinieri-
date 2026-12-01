-- Additive reference catalogue entries for the two supported service environments.
-- Existing Carabinieri and Guardia di Finanza catalogue rows are preserved.
-- This migration does not create simulated credentials or fabricate question banks.
begin;

insert into public.department_catalog (id,name,description,source_url,active,service_branch) values
('cc_scuole','Comando delle Scuole dell’Arma','Articolazione dedicata alla formazione e all’addestramento del personale.','https://www.carabinieri.it/chi-siamo/oggi/organizzazione',true,'carabinieri'),
('cc_mobile','Comando Unità Mobili e Specializzate','Comando di vertice delle componenti mobili e specializzate dell’Arma.','https://www.carabinieri.it/chi-siamo/oggi/organizzazione',true,'carabinieri'),
('cc_cufaa','Comando Unità Forestali, Ambientali e Agroalimentari','Componente specializzata per tutela forestale, ambientale e agroalimentare.','https://www.carabinieri.it/chi-siamo/oggi/organizzazione',true,'carabinieri'),
('cc_nas','Comando Carabinieri per la Tutela della Salute (NAS)','Specialità dedicata alla tutela della salute pubblica e alla vigilanza nei settori di competenza.','https://www.carabinieri.it/chi-siamo/oggi/organizzazione',true,'carabinieri'),
('cc_nil','Comando Carabinieri per la Tutela del Lavoro','Specialità dedicata alla vigilanza e alla tutela della normativa lavoristica.','https://www.carabinieri.it/chi-siamo/oggi/organizzazione',true,'carabinieri'),
('cc_tpc','Comando Carabinieri per la Tutela del Patrimonio Culturale','Specialità dedicata alla protezione del patrimonio culturale e artistico.','https://www.carabinieri.it/chi-siamo/oggi/organizzazione',true,'carabinieri'),
('cc_agroalimentare','Comando Carabinieri per la Tutela Agroalimentare','Reparto speciale dipendente dal CUFAA, impegnato nella tutela della filiera agroalimentare e nella verifica del corretto impiego dei finanziamenti comunitari.','https://www.carabinieri.it/chi-siamo/oggi/organizzazione/tutela-forestale-ambientale-e-agroalimentare',true,'carabinieri')
on conflict (id) do nothing;

commit;

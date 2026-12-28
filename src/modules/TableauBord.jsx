import { useState } from 'react';
import { getVenue } from '../core/venue.js';
import { ETATS, dateLabel, nameOf, plural, stats as compter, today } from '../core/seance.js';
import { NOMS, COULEURS, agenda, ajouterJours, aCommander, conflits } from '../core/activites.js';
import { lireTarifs, mouvements, totaliser } from '../core/finances.js';
import { euro, jourTexte } from '../core/types.js';
import { demo } from '../core/demo.js';
import { SeanceForm } from '../ui/forms.jsx';
import { Fig } from '../ui/Fig.jsx';
import FicheVue from '../ui/FicheVue.jsx';
import { pannes } from '../core/technique.js';
import Sheet from '../ui/Sheet.jsx';

export default function TableauBord({ app }) {
  const [ajout, setAjout] = useState(false);
  const [vente, setVente] = useState(false);
  const jour = today(), bientot = ajouterJours(jour, 14);
  const evts = agenda(app.liste, app.docs);
  const duJour = evts.filter((e) => e.date === jour);
  const seances = app.docs.filter((d) => d.date === jour).sort((a, b) => a.time.localeCompare(b.time));
  const suite = evts.filter((e) => e.date > jour && e.date <= bientot).slice(0, 8);
  const annonces = app.liste('annonce').filter((a) => !a.date || a.date >= jour).sort((a, b) => (b.urgent === 'Urgente') - (a.urgent === 'Urgente'));
  const manque = aCommander(app.liste('article'));
  const soins = evts.filter((e) => e.type === 'soin' && e.date >= jour && e.date <= bientot);
  const heurts = conflits(evts.filter((e) => e.date >= jour && e.date <= bientot));
  const argent = totaliser(mouvements(app.docs, app.liste, lireTarifs(app.etat.fiches)).filter((m) => m.date === jour));
  const casse = pannes(app.liste('intervention'));
  const vide = !Object.keys(app.etat.fiches).length;
  return (
    <div className="scroll"><div className="wide">
      <div className="h-row"><h1>{dateLabel({ date: jour, time: '' })}</h1><button className="btn gold" onClick={() => setAjout(true)}>Nouvelle séance</button></div>
      {vide && (
        <section className="block invite"><h2>Bienvenue sous le chapiteau</h2>
          <p>Les séances ARBRE sont déjà au calendrier. Pour découvrir toutes les rubriques sans aucun vrai nom, chargez des données inventées : elles s’effacent d’un bouton dans Réglages.</p>
          <button className="btn" onClick={() => { app.agir(demo(getVenue()), 'Données fictives chargées.'); }}>Charger des données fictives</button>
        </section>
      )}
      {annonces.map((a) => <section key={a.id} className={`block annonce ${a.urgent === 'Urgente' ? 'urgent' : ''}`}><b>{a.titre}</b>{a.remarques && <p>{a.remarques}</p>}</section>)}
      <div className="deux">
        <div>
          <h2>Séances du jour</h2>
          {!seances.length && <p className="hint">Aucune séance aujourd’hui.</p>}
          {seances.map((d) => <Seance key={d.id} d={d} app={app} />)}
          <h2>Activités du jour</h2>
          <Lignes evts={duJour.filter((e) => e.type !== 'seance')} app={app} vide="Aucune autre activité aujourd’hui." />
          <h2>Les deux prochaines semaines</h2>
          <Lignes evts={suite} app={app} dates vide="Rien de prévu." />
        </div>
        <div>
          {heurts.length > 0 && <section className="block urgent"><h2>Conflits de planning</h2>{heurts.map((c, i) => <p key={i}>{jourTexte(c.date)} : <b>{c.quoi}</b> est prévu pour « {c.a.titre} » et « {c.b.titre} ».</p>)}</section>}
          {casse.length > 0 && <section className="block urgent"><h2>Pannes</h2><ul className="simple">{casse.map((i) => <li key={i.id}><span>{app.fiche(i.equipement)?.titre || 'Matériel'} : {i.titre}</span></li>)}</ul><button className="btn" onClick={() => app.go('technique')}>Voir la technique</button></section>}
          <section className="block"><h2>Ventes annexes</h2><button className="btn" onClick={() => setVente(true)}>Ajouter une vente</button></section>
          {app.gestion && <section className="block"><h2>Recettes du jour</h2><div className="figs"><Fig n={euro(argent.encaisse)} t="encaissé" tone="ok" /><Fig n={euro(argent.reste)} t="à percevoir" tone={argent.reste ? 'due' : ''} /></div><button className="btn" onClick={() => app.go('recettes')}>Voir les finances</button></section>}
          <section className="block"><h2>À réapprovisionner</h2>{manque.length ? <ul className="simple">{manque.map((a) => <li key={a.id}><span>{a.titre}</span><b>{a.quantite || 0} {a.unite}</b></li>)}</ul> : <p className="hint">Aucun stock bas.</p>}<button className="btn" onClick={() => app.go('stocks')}>Voir les stocks</button></section>
          <section className="block"><h2>Animaux</h2>{soins.length ? <ul className="simple">{soins.map((s) => <li key={s.id}><span>{s.titre}</span><b>{jourTexte(s.date)}</b></li>)}</ul> : <p className="hint">Aucun soin prévu dans les deux semaines.</p>}<button className="btn" onClick={() => app.go('animaux')}>Voir les animaux</button></section>
        </div>
      </div>
      {vente && <FicheVue type="vente" app={app} onClose={() => setVente(false)} />}
      {ajout && <Sheet title="Nouvelle séance" onClose={() => setAjout(false)}><SeanceForm label="Créer la séance" onSubmit={(x) => app.create(x, 'accueil')} /></Sheet>}
    </div></div>
  );
}
function Seance({ d, app }) {
  const s = compter(d, getVenue(d.opts.miroir));
  const alertes = [s.missing && `${plural(s.missing, 'personne')} sans place attribuée`, s.non && `${plural(s.non, 'place')} à régler`].filter(Boolean);
  return (
    <section className="block arche">
      <div className="h-row"><h3>{d.time ? d.time.replace(':', ' h ') : 'Heure non précisée'}{d.title && <i> {d.title}</i>}</h3><span className={`etat ${d.etat}`}>{ETATS[d.etat]}</span></div>
      <div className="figs"><Fig n={s.reserved} t="réservées" /><Fig n={s.here} t="arrivés" tone="ok" /><Fig n={s.expected} t="attendus" /><Fig n={s.free} t="places libres" /></div>
      {alertes.length > 0 && <p className="alert">{alertes.join(', ')}.</p>}
      <div className="row"><button className="btn" onClick={() => app.open(d.id, 'accueil')}>Accueil</button><button className="btn" onClick={() => app.open(d.id, 'placement')}>Placement</button></div>
    </section>
  );
}
export function Lignes({ evts, app, dates, vide }) {
  if (!evts.length) return <p className="hint">{vide}</p>;
  return (
    <ul className="lignes">{evts.map((e) => (
      <li key={e.id}><button onClick={() => app.voir(e)}><i style={{ background: COULEURS[e.type] }} /><span><b>{e.titre}</b><small>{dates && `${jourTexte(e.date)}, `}{e.debut ? e.debut.replace(':', ' h ') : 'journée'}{e.fin && ` à ${e.fin.replace(':', ' h ')}`}, {e.prevision && 'prévu, '}{e.type === 'rdv' ? e.genre : NOMS[e.type]}{e.pax ? `, ${plural(e.pax, 'personne')}` : ''}</small></span></button></li>
    ))}</ul>
  );
}
export { nameOf };

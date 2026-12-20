// Worker de <ModeleLocal> : empreinte SHA-256 d'un fichier de plusieurs centaines de Mo, lu par
// tranches, sans bloquer la page. Reçoit { blob }, renvoie des messages « progression », puis
// « fin » (avec sha256) ou « erreur ».
import { sha256Blob } from './sha256';

self.onmessage = async (e: MessageEvent<{ blob: Blob }>) => {
  try {
    const sha256 = await sha256Blob(e.data.blob, (lus, total) => self.postMessage({ type: 'progression', lus, total }));
    self.postMessage({ type: 'fin', sha256 });
  } catch (err) {
    self.postMessage({ type: 'erreur', message: String(err) });
  }
};

export function exportarTxt(votes, geradoEm = new Date().toISOString()) {
  const registros = votes.map(({user, school, scores, comment}) => ({
    user, school, scores, comment: comment ?? ''
  }));
  return JSON.stringify({geradoEm, votes: registros}, null, 2) + '\n';
}

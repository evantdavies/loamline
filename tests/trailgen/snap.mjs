const sim = await import(process.argv[2]);
for (const id of ['gen:1.d20261203', 'gen:1.sK7MQXP.m3x0', 'gen:1.sAAAAAA.l5j0', 'gen:1.s222222.s1f4']) {
  const info = sim.TrailGen.genTrailInfo(id);
  const c = sim.TrailGen.compileGen(id);
  const m = sim.getZoneMeta(id);
  let h = 0; for (const p of c.trail.pts) h = (h * 31 + Math.round(p.x * 100) + Math.round(p.y * 100) * 7 + Math.round(p.z * 100) * 13) | 0;
  console.log(JSON.stringify({ id, pieces: sim.Codec.packPieces(info.plan.pieces), attempt: info.attempt, name: m.name, medals: m.medals, finish: Math.round(c.finishS), hash: h }));
}

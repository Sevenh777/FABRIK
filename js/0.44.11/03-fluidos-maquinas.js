Object.assign(N, {
  pump: 'Bomba fluvial',
  well: 'Poço elétrico',
  pipe: 'Tubulação',
  underpipe: 'Tubulação subterrânea',
  tank: 'Reservatório',
  electrolyzer: 'Eletrolisador',
  hydrogenfurnace: 'Forno de redução H₂'
});
Object.assign(C, {
  pump: { plate: 8, motor: 1 },
  well: { plate: 12, motor: 1 },
  pipe: { plate: 1 },
  underpipe: { plate: 2, stone: 1 },
  tank: { plate: 8 },
  electrolyzer: { steel: 4, motor: 2, wire: 8 },
  hydrogenfurnace: { steel: 8, motor: 2, plate: 10 }
});
Object.assign(P, { pump: 220, well: 300, pipe: 12, underpipe: 24, tank: 100, electrolyzer: 650, hydrogenfurnace: 850 });
Object.assign(ELECTRIC_POWER, {
  pump: 2,
  well: 2,
  electrolyzer: 4,
  hydrogenfurnace: 5,
  inserter: 0.25,
  longinserter: 0.5
});
Object.assign(I, { dri: ['Ferro reduzido', '#a5b7bd', 28] });
R.dri = [{ crushed: 2 }, 1];
recipes.hydrogenfurnace = ['dri'];
N.hsteel = 'Aço de redução direta';
R.hsteel = [{ dri: 1 }, 1];
recipes.electricsteelworks.push('hsteel');
Object.assign(N, { vent: 'Válvula de descarte' });
Object.assign(C, { vent: { plate: 3, gear: 1 } });
Object.assign(P, { vent: 65 });
// Diversificação industrial 0.22.0
for (const [k, name, color, value, type, inputs, quantity] of [
  ['limepowder', 'Calcário moído', '#d6cfaa', 2, 'crusher', { limestone: 1 }, 2],
  ['quicklime', 'Cal virgem', '#e8e6d7', 7, 'furnace', { limepowder: 2 }, 1],
  ['beam', 'Viga de aço', '#91a8b8', 85, 'rolling', { bar: 2 }, 1],
  ['nail', 'Prego', '#b8c5cd', 5, 'forming', { steelwire: 1 }, 8],
  ['staple', 'Grampo', '#9eafb9', 6, 'forming', { steelwire: 1 }, 6],
  ['rivet', 'Rebite', '#c5b9a9', 8, 'forming', { bar: 1 }, 6],
  ['nut', 'Porca', '#a8b5c1', 12, 'forming', { bar: 1 }, 4],
  ['washer', 'Arruela', '#d1d6db', 6, 'forming', { steelsheet: 1 }, 8],
  ['spring', 'Mola', '#899fb2', 20, 'forming', { steelwire: 1 }, 2],
  ['steelpipe', 'Tubo de aço', '#849ba7', 85, 'forming', { steelsheet: 2 }, 1],
  ['copperpipe', 'Tubo de cobre', '#d18c60', 21, 'forming', { cusheet: 1 }, 1],
  ['terminal', 'Terminal elétrico', '#edb477', 5, 'forming', { cusheet: 1 }, 4],
  ['bearing', 'Rolamento', '#b3c6d0', 90, 'assembler', { bar: 2 }, 1],
  ['coil', 'Bobina elétrica', '#c68b49', 35, 'assembler', { wire: 4 }, 1],
  ['pallet', 'Palete', '#b58a55', 60, 'assembler', { plank: 4, nail: 8 }, 1],
  ['reinforcedcrate', 'Caixa reforçada', '#a47b49', 62, 'assembler', { crate: 1, nail: 8 }, 1],
  ['structure', 'Estrutura metálica', '#788e9e', 250, 'assembler', { beam: 2, rivet: 8 }, 1],
  ['woodbeam', 'Viga de madeira', '#b68b56', 7, 'saw', { wood: 2 }, 1],
  ['plywood', 'Compensado', '#c6a16e', 16, 'assembler', { plank: 4 }, 1],
  ['woodpanel', 'Painel de madeira', '#b99561', 27, 'assembler', { plank: 4, nail: 2 }, 1],
  ['woodspool', 'Carretel de madeira', '#a98050', 35, 'assembler', { plank: 6, nail: 2 }, 1],
  ['industrialcrate', 'Caixa industrial', '#ad8658', 52, 'assembler', { plywood: 2, nail: 3 }, 1],
  ['shaft', 'Eixo de transmissão', '#a6bac5', 85, 'forming', { bar: 2 }, 1],
  ['piston', 'Pistão', '#c1cbd0', 85, 'assembler', { bar: 1, steelsheet: 1 }, 1],
  ['gearbox', 'Caixa de transmissão', '#899da9', 320, 'assembler', { gear: 4, bearing: 2 }, 1],
  ['industrialvalve', 'Válvula industrial', '#879fa9', 190, 'assembler', { steelpipe: 1, steelsheet: 2 }, 1],
  ['chassis', 'Chassi', '#718b99', 950, 'assembler', { structure: 2, beam: 4 }, 1],
  ['tire', 'Pneu', '#343b40', 250, 'assembler', { rubber: 4, steelwire: 2 }, 1],
  ['dieselengine', 'Motor a diesel', '#788c95', 1800, 'assembler', { piston: 4, shaft: 2, steelsheet: 4 }, 1],
  ['truckcab', 'Cabine de caminhão', '#7796a4', 1200, 'assembler', { steelsheet: 6, structure: 2 }, 1]
]) {
  I[k] = [name, color, value];
  R[k] = [inputs, quantity];
  recipes[type].push(k);
  recipes[ELECTRIC_UPGRADES[type]].push(k);
}
const outputCapacity = (m) => Math.max(6, (R[m.recipe]?.[1] || 1) + (waste[m.recipe] || 0));
Object.assign(N, { shiplarge: 'Expedição regional' });
C.shiplarge = { plank: 24, plate: 18, gear: 6 };
P.shiplarge = 360;
N.projectsite = 'Canteiro de megaprojeto';
C.projectsite = { plank: 20, brick: 20, gear: 4 };
P.projectsite = 500;
const isShip = (t) => t === 'shiplarge';
N.steaminserter = 'Braço mecânico a vapor';
C.steaminserter = { plate: 3, gear: 2, sheet: 1 };
P.steaminserter = 25;
N.longsteaminserter = 'Braço mecânico a vapor longo';
C.longsteaminserter = { plate: 3, gear: 2 };
P.longsteaminserter = 45;
Object.assign(N, { oilrig: 'Extratora de petróleo' });
C.oilrig = { motor: 2, shaft: 2, industrialvalve: 2, structure: 4 };
P.oilrig = 1800;
ELECTRIC_POWER.oilrig = 3;
I.oil = ['Petróleo bruto', '#302a24', 8];
FLUID.oil = 'Petróleo bruto';
FC.oil = '#302a24';
N.refinery = 'Refinaria de petróleo';
C.refinery = { steelpipe: 8, industrialvalve: 4, motor: 2, steelsheet: 8, structure: 4 };
P.refinery = 4500;
ELECTRIC_POWER.refinery = 6;
Object.assign(FLUID, { diesel: 'Diesel', naphtha: 'Nafta', residue: 'Resíduo pesado' });
Object.assign(FC, { diesel: '#c69a45', naphtha: '#79c4cf', residue: '#79553d' });
N.reactor = 'Reator químico';
C.reactor = { steelpipe: 4, industrialvalve: 2, motor: 1, steelsheet: 4 };
P.reactor = 1200;
ELECTRIC_POWER.reactor = 4;
I.rubber = ['Borracha sintética', '#41484b', 45];
R.rubber = [{ naphtha: 2 }, 2];
recipes.reactor = ['rubber'];
N.road = 'Estrada industrial';
C.road = { gravel: 2, brick: 1 };
P.road = 25;
N.dock = 'Doca logística';
C.dock = { steelsheet: 4, structure: 4, motor: 2, brick: 8 };
P.dock = 950;
ELECTRIC_POWER.dock = 2;
const MACHINE_DEFS = Object.freeze(
  Object.fromEntries(
    Object.keys(C).map((type) => [
      type,
      Object.freeze({
        type,
        name: N[type] || type,
        buildCost: C[type],
        price: P[type],
        recipes: recipes[type] || [],
        energy: Object.freeze(
          ELECTRIC_POWER[type]
            ? { mode: 'electric', unitsPerCraft: ELECTRIC_POWER[type] }
            : type === 'generator'
              ? { mode: 'generator', capacityPerTick: 4 }
              : type === 'solar'
                ? { mode: 'solar', capacityPerTick: 2 }
                : type === 'battery'
                  ? { mode: 'storage', capacity: 100 }
                  : ['road', 'vent', 'projectsite', 'underpipe'].includes(type)
                    ? { mode: 'none' }
                    : { mode: 'fuel' }
        ),
        craftTicks: ['refinery', 'reactor'].includes(type) ? 10 : ['furnace', 'electricfurnace'].includes(type) ? 6 : 4
      })
    ])
  )
);
const machineDef = (type) => MACHINE_DEFS[type] || null;
const isElectricConsumer = (m) => machineDef(m?.type)?.energy.mode === 'electric';
const powered = (m) => machineDef(m?.type)?.energy.mode === 'fuel';
const machineFuelKeys = (m) => Object.keys(fuel).sort((a, b) => fuel[b] - fuel[a]);

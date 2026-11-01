// spec.md §6: 8 yolun hepsi doğru sona ulaşır.
const STORY = require('../../../src/story.js');

const PATHS = [
  ['A', 'A', 'A', 'SON · SİSTEM AYAKTA'],
  ['A', 'B', 'A', 'SON · SİSTEM AYAKTA'],
  ['B', 'A', 'A', 'SON · SİSTEM AYAKTA'],
  ['B', 'B', 'A', 'SON · İKİNCİ ÇÖKÜŞ'],
  ['A', 'A', 'B', 'SON · KVKK İHLALİ'],
  ['A', 'B', 'B', 'SON · KVKK İHLALİ'],
  ['B', 'A', 'B', 'SON · KVKK İHLALİ'],
  ['B', 'B', 'B', 'SON · KVKK İHLALİ'],
];

function startAs(level = 'mid', role = 'backend', goal = 'arch') {
  cy.get(`[data-cy=opt-level-${level}]`).click();
  cy.get(`[data-cy=opt-role-${role}]`).click();
  cy.get(`[data-cy=opt-goal-${goal}]`).click();
  cy.get('[data-cy=profile-start]').click();
  cy.get('[data-cy=next]').click(); // kriz sahnesi → Karar 1
}

describe('Tüm yollar (3 karar × 2 seçenek = 8 yol)', () => {
  PATHS.forEach(([d1, d2, d3, ending]) => {
    it(`${d1}-${d2}-${d3} → ${ending}`, () => {
      cy.visit('/');
      startAs();
      [d1, d2, d3].forEach((pick, i) => {
        const d = STORY.decisions[i];
        cy.get('[data-cy=scene-title]').should('have.text', d.title);
        cy.get(`[data-cy=choice-${pick}]`).click();
        // Her seçimden sonra: ne oldu + neden oldu
        cy.get('[data-cy=result-what]').should('contain', d.choices[pick].what);
        cy.get('[data-cy=result-why]').should('contain', d.choices[pick].why);
        cy.get('[data-cy=next]').click();
      });
      cy.get('[data-cy=ending-title]').should('have.text', ending);
      cy.get('[data-cy=timeline] li').should('have.length', 3);
    });
  });

  it('K3: KVKK B, diğer kararlardan bağımsız olarak kötü sondur ve Kanun\'a atıf yapar', () => {
    cy.visit('/');
    startAs();
    ['A', 'A', 'B'].forEach((p) => { cy.get(`[data-cy=choice-${p}]`).click(); cy.get('[data-cy=next]').click(); });
    cy.get('[data-cy=ending-title]').should('have.text', 'SON · KVKK İHLALİ');
    cy.contains('6698 sayılı').should('be.visible');
  });

  it('İyi sonda bile riskli kararların bedeli gösterilir (A-B-A)', () => {
    cy.visit('/');
    startAs();
    ['A', 'B', 'A'].forEach((p) => { cy.get(`[data-cy=choice-${p}]`).click(); cy.get('[data-cy=next]').click(); });
    cy.get('[data-cy=ending-title]').should('have.text', 'SON · SİSTEM AYAKTA');
    cy.get('[data-cy=cost-notes]').should('contain', STORY.costNotes.d2B);
  });

  it('Baştan oyna profile döner ve önceki seçimleri temizler', () => {
    cy.visit('/');
    startAs();
    ['A', 'A', 'A'].forEach((p) => { cy.get(`[data-cy=choice-${p}]`).click(); cy.get('[data-cy=next]').click(); });
    cy.get('[data-cy=restart]').click();
    cy.get('[data-cy=profile-start]').should('be.disabled');
    cy.get('[data-cy=opt-level-mid]').should('have.attr', 'aria-pressed', 'false');
  });
});

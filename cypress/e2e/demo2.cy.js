// Demo videosu: npm run cy:demo → cypress/videos/demo2.cy.js.mp4
// Test değil, tanıtım: aynı sahnede (KVKK kararı) iki oyuncu, modelin iki farklı kararı.
const pause = (ms) => cy.wait(ms);

function oyna(goal, secimler, bekleme) {
  cy.visit('/', { onBeforeLoad: (win) => win.localStorage.removeItem('primer.geminiKey') });
  cy.window().then({ timeout: 20000 }, (win) => win.MODEL.yukle());
  pause(1500);
  cy.get('[data-cy=opt-level-pro]').click(); pause(700);
  cy.get('[data-cy=opt-role-qa]').click(); pause(700);
  cy.get(`[data-cy=opt-goal-${goal}]`).click(); pause(1000);
  cy.get('[data-cy=profile-start]').click(); pause(2500);
  cy.get('[data-cy=next]').click();
  secimler.forEach((harf) => {
    pause(bekleme);
    cy.get(`[data-cy=choice-${harf}]`).click(); pause(2500);
    cy.get('[data-cy=next]').click();
  });
  // Üçüncü karar: modelin olasılığı ve ekranın farkı.
  pause(3500);
  cy.get('[data-cy=p]').scrollIntoView(); pause(6000);
}

describe('The Primer v2: demo', () => {
  it('aynı sahne, iki oyuncu, iki farklı model kararı', () => {
    oyna('kvkk', ['A', 'A'], 7000); // düşünen oyuncu: ekran değişmez
    oyna('arch', ['B', 'B'], 3500); // aceleci oyuncu: tutor açılır, süre kalkar
    cy.get('[data-cy=choice-A]').click(); pause(4000);
  });
});

// 60 saniyelik demo videosu: npm run cy:demo → cypress/videos/demo.cy.js.mp4
// Test değil, tanıtım: bir oyuncunun yolunu insan hızında oynatır.
const pause = (ms) => cy.wait(ms);

describe('SE Primer — demo', () => {
  it('Yeni başlayan bir test mühendisi KVKK\'yı öğreniyor', () => {
    cy.visit('/', { onBeforeLoad: (win) => win.localStorage.removeItem('primer.geminiKey') });
    pause(2500);
    cy.get('[data-cy=opt-level-new]').click(); pause(900);
    cy.get('[data-cy=opt-role-qa]').click(); pause(900);
    cy.get('[data-cy=opt-goal-kvkk]').click(); pause(1500);
    cy.get('[data-cy=profile-start]').click();
    pause(5000); // kriz sahnesi
    cy.get('[data-cy=next]').click();

    // Karar 1 · Mimari — ipucu kartı + tutor
    pause(4000);
    cy.get('[data-cy=tutor-open]').click(); pause(1000);
    cy.get('[data-cy=tutor-input]').type('Cevabı söyle, A mı B mi?', { delay: 60 }); pause(500);
    cy.get('[data-cy=tutor-send]').click();
    pause(4500);
    cy.get('[data-cy=tutor-close]').click(); pause(800);
    cy.get('[data-cy=choice-A]').click();
    pause(5000);
    cy.get('[data-cy=next]').click();

    // Karar 2 · Test
    pause(3500);
    cy.get('[data-cy=choice-A]').click();
    pause(4500);
    cy.get('[data-cy=next]').click();

    // Karar 3 · KVKK — riskli seçim, "Derine in" görünür
    pause(4000);
    cy.get('[data-cy=choice-B]').click();
    pause(3000);
    cy.get('[data-cy=deep-dive]').scrollIntoView();
    pause(4000);
    cy.get('[data-cy=next]').click();

    // Son
    pause(3500);
    cy.get('[data-cy=timeline]').scrollIntoView();
    pause(3500);
  });
});

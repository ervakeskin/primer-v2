// Giriş profili ve kişiselleştirme (spec.md §3.2–3.3, K1, K2).
const STORY = require('../../../src/story.js');

function pickProfile(level, role, goal) {
  cy.get(`[data-cy=opt-level-${level}]`).click();
  cy.get(`[data-cy=opt-role-${role}]`).click();
  cy.get(`[data-cy=opt-goal-${goal}]`).click();
  cy.get('[data-cy=profile-start]').click();
}

describe('Profil ve kişiselleştirme', () => {
  it('Üç soru cevaplanmadan başlanamaz', () => {
    cy.visit('/');
    cy.get('[data-cy=profile-start]').should('be.disabled');
    cy.get('[data-cy=opt-level-new]').click();
    cy.get('[data-cy=opt-role-qa]').click();
    cy.get('[data-cy=profile-start]').should('be.disabled');
    cy.get('[data-cy=opt-goal-kvkk]').click();
    cy.get('[data-cy=profile-start]').should('be.enabled');
  });

  it('K1: Yeni başlayan her kararda ipucu görür, zamanlayıcı görmez', () => {
    cy.visit('/');
    pickProfile('new', 'backend', 'arch');
    cy.get('[data-cy=next]').click();
    STORY.decisions.forEach((d) => {
      cy.get('[data-cy=hint-card]').should('contain', d.hint);
      cy.get('[data-cy=timer]').should('not.exist');
      cy.get('[data-cy=choice-A]').click();
      cy.get('[data-cy=next]').click();
    });
  });

  it('Biraz deneyimli: ne ipucu ne zamanlayıcı, tutor var', () => {
    cy.visit('/');
    pickProfile('mid', 'backend', 'arch');
    cy.get('[data-cy=next]').click();
    cy.get('[data-cy=hint-card]').should('not.exist');
    cy.get('[data-cy=timer]').should('not.exist');
    cy.get('[data-cy=tutor-open]').should('be.visible');
  });

  it('K2: Deneyimli oyuncuda 60 sn dolarsa B uygulanır ve "Süre doldu" görünür', () => {
    cy.clock();
    cy.visit('/');
    pickProfile('pro', 'devops', 'test');
    cy.get('[data-cy=next]').click();
    // Karar 1'i zamanında ver
    cy.get('[data-cy=timer]').should('be.visible');
    cy.get('[data-cy=hint-card]').should('not.exist');
    cy.get('[data-cy=choice-A]').click();
    cy.get('[data-cy=timeout-badge]').should('not.exist');
    cy.get('[data-cy=next]').click();
    // Karar 2'de bekle
    cy.get('[data-cy=timer-text]').should('have.text', '60 sn');
    cy.tick(30000);
    cy.get('[data-cy=timer-text]').should('have.text', '30 sn');
    cy.tick(30000);
    cy.get('[data-cy=timeout-badge]').should('be.visible');
    cy.get('[data-cy=scene-title]').should('have.text', STORY.decisions[1].choices.B.label);
  });

  it('Tutor\'u açıp kapatmak zamanlayıcıyı sıfırlamaz', () => {
    cy.clock();
    cy.visit('/');
    pickProfile('pro', 'qa', 'arch');
    cy.get('[data-cy=next]').click();
    cy.tick(20000);
    cy.get('[data-cy=tutor-open]').click();
    cy.get('[data-cy=tutor-close]').click();
    cy.get('[data-cy=timer-text]').should('have.text', '40 sn');
  });

  it('Rol, sahne metnini değiştirir', () => {
    ['backend', 'qa', 'devops'].forEach((role) => {
      cy.visit('/');
      pickProfile('mid', role, 'arch');
      cy.get('[data-cy=role-line]').should('have.text', STORY.intro.roleLine[role]);
      cy.get('[data-cy=next]').click();
      cy.get('[data-cy=role-line]').should('have.text', STORY.decisions[0].roleLine[role]);
    });
  });

  it('Hedef, yalnızca eşleşen kararda "Derine in" gösterir', () => {
    cy.visit('/');
    pickProfile('mid', 'backend', 'test');
    cy.get('[data-cy=next]').click();
    cy.get('[data-cy=choice-A]').click(); // d1 mimari
    cy.get('[data-cy=deep-dive]').should('not.exist');
    cy.get('[data-cy=next]').click();
    cy.get('[data-cy=choice-A]').click(); // d2 test
    cy.get('[data-cy=deep-dive]').should('contain', STORY.decisions[1].deepDive);
    cy.get('[data-cy=next]').click();
    cy.get('[data-cy=choice-A]').click(); // d3 kvkk
    cy.get('[data-cy=deep-dive]').should('not.exist');
  });
});

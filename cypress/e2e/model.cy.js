// spec.md §12: K7, K8, K9 ve "model yoksa v1".
function kararaGel(level, goal) {
  cy.visit('/');
  cy.window().then({ timeout: 20000 }, (win) => win.MODEL.yukle());
  cy.get(`[data-cy=opt-level-${level}]`).click();
  cy.get('[data-cy=opt-role-qa]').click();
  cy.get(`[data-cy=opt-goal-${goal}]`).click();
  cy.get('[data-cy=profile-start]').click();
  cy.get('[data-cy=next]').click();
}

function sec(letter) {
  cy.get(`[data-cy=choice-${letter}]`).click();
  cy.get('[data-cy=next]').click();
}

const olasilik = () => cy.get('[data-cy=p]').should(($p) => expect($p.text()).to.match(/^0\.\d{6}$/)).then(($p) => Number($p.text()));

describe('Model oyunun davranışını değiştirir', () => {
  it('K7 + K9: yüksek riskte tutor soru sorar, süre baskısı kalkar, seçim oyuncuda kalır', () => {
    kararaGel('pro', 'arch');
    sec('B'); sec('B');
    olasilik().should('be.gte', 0.5);
    cy.get('[data-cy=tutor-sheet]').should('be.visible');
    cy.get('[data-cy=tutor-reply]').should('contain', '?');
    cy.get('[data-cy=timer]').should('not.exist');
    cy.get('[data-cy=choice-A]').click();
    cy.get('[data-cy=result-what]').should('exist');
  });

  it('K8: düşük riskte ekran v1 ile aynı', () => {
    kararaGel('pro', 'kvkk');
    sec('A'); sec('A');
    olasilik().should('be.lt', 0.5);
    cy.get('[data-cy=tutor-sheet]').should('not.exist');
    cy.get('[data-cy=timer]').should('exist');
  });

  it('model inemezse oyun v1 davranışıyla sürer', () => {
    cy.intercept('**/model.onnx', { statusCode: 404 });
    kararaGel('pro', 'arch');
    sec('B'); sec('B');
    cy.get('[data-cy=p]').should('have.text', '–');
    cy.get('[data-cy=tutor-sheet]').should('not.exist');
    cy.get('[data-cy=timer]').should('exist');
  });
});

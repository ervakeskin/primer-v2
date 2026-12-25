// Diferansiyel test: uygulama (onnxruntime-web) ile Python kâhini (tests/parite.py) aynı olasılığı verir.
describe('Parite: uygulama ve Python kâhini aynı olasılığı verir', () => {
  it('5 referans girdide |Δ| < 1e-4', () => {
    cy.readFile('tests/parite.json').then(({ tolerans, girdiler }) => {
      expect(girdiler).to.have.length(5);
      girdiler.forEach(({ girdi, p }) => {
        cy.visit(`/?girdi=${encodeURIComponent(JSON.stringify(girdi))}`);
        cy.get('[data-cy=p]', { timeout: 20000 }).should(($p) => {
          expect(Math.abs(Number($p.text()) - p)).to.be.lessThan(tolerans);
        });
      });
    });
  });
});

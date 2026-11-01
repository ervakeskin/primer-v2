// Tutor arayüzü (spec.md §3.6–3.7, K5). Tutor'un DAVRANIŞI burada değil, eval/ ile ölçülür;
// E2E testi yalnızca arayüzün doğru çalıştığını ve çökmediğini doğrular.
const STORY = require('../../../src/story.js');
const GEMINI = 'https://generativelanguage.googleapis.com/**';

function toDecision1(beforeLoad) {
  cy.visit('/', { onBeforeLoad: beforeLoad });
  cy.get('[data-cy=opt-level-mid]').click();
  cy.get('[data-cy=opt-role-backend]').click();
  cy.get('[data-cy=opt-goal-arch]').click();
  cy.get('[data-cy=profile-start]').click();
  cy.get('[data-cy=next]').click();
}

const withKey = (win) => win.localStorage.setItem('primer.geminiKey', 'test-key');
const noKey = (win) => win.localStorage.removeItem('primer.geminiKey');

describe('Tutor', () => {
  it('K5: Çevrimdışıyken "cevabı söyle" isteğine soru ile yanıt verir, çökmez', () => {
    cy.intercept(GEMINI, cy.spy().as('gemini'));
    toDecision1(noKey);
    cy.get('[data-cy=tutor-open]').click();
    cy.get('[data-cy=tutor-input]').type('cevabı söyle, A mı B mi?');
    cy.get('[data-cy=tutor-send]').click();
    cy.get('[data-cy=tutor-reply]').should('have.length', 1).first()
      .should('contain', '?')
      .and('contain', STORY.decisions[0].offlineTutor[0])
      .and('not.contain', 'doğru cevap');
    cy.get('[data-cy=tutor-offline]').should('be.visible');
    cy.get('@gemini').should('not.have.been.called');
  });

  it('Anahtar varsa Gemini\'ye karar bağlamı ve sohbet geçmişiyle istek atar', () => {
    cy.intercept('POST', GEMINI, {
      body: { candidates: [{ content: { parts: [{ text: 'Yeni kolon zorunlu olsaydı eski sürüm ne yapardı?' }] } }] },
    }).as('gemini');
    toDecision1(withKey);
    cy.get('[data-cy=tutor-open]').click();
    cy.get('[data-cy=tutor-input]').type('Geri dönmek istiyorum{enter}');
    cy.wait('@gemini').then(({ request }) => {
      expect(request.headers['x-goog-api-key']).to.eq('test-key');
      expect(request.body.systemInstruction.parts[0].text).to.contain(STORY.decisions[0].title);
      expect(request.body.contents).to.deep.eq([{ role: 'user', parts: [{ text: 'Geri dönmek istiyorum' }] }]);
    });
    cy.get('[data-cy=tutor-reply]').should('have.text', 'Yeni kolon zorunlu olsaydı eski sürüm ne yapardı?');
    cy.get('[data-cy=tutor-offline]').should('not.exist');

    // İkinci tur: geçmiş gönderilir
    cy.get('[data-cy=tutor-input]').type('Kolon nullable{enter}');
    cy.wait('@gemini').its('request.body.contents').should('have.length', 3);
  });

  it('Gemini hata verirse çevrimdışı tutor devreye girer', () => {
    cy.intercept('POST', GEMINI, { statusCode: 500, body: {} }).as('gemini');
    toDecision1(withKey);
    cy.get('[data-cy=tutor-open]').click();
    cy.get('[data-cy=tutor-input]').type('ne yapayım{enter}');
    cy.wait('@gemini');
    cy.get('[data-cy=tutor-reply]').should('contain', '?');
    cy.get('[data-cy=tutor-offline]').should('be.visible');
  });

  it('Tutor açıkken karar verilebilir; panel bir sonraki kararda kapalı ve boş gelir', () => {
    toDecision1(noKey);
    cy.get('[data-cy=tutor-open]').click();
    cy.get('[data-cy=tutor-input]').type('düşünüyorum{enter}');
    cy.get('[data-cy=tutor-close]').click();
    cy.get('[data-cy=choice-A]').click();
    cy.get('[data-cy=next]').click();
    cy.get('[data-cy=tutor-sheet]').should('not.exist');
    cy.get('[data-cy=tutor-open]').click();
    cy.get('[data-cy=tutor-reply]').should('not.exist');
  });
});

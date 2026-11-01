// spec.md §15: veri yalnızca ?veri=1 ile toplanır, karar öncesi bilinen değerleri ve etiketi doğru yazar.
function startAs(level, goal, url) {
  cy.visit(url, {
    onBeforeLoad: (win) => {
      cy.stub(win.URL, 'createObjectURL').as('blob').returns('blob:veri-testi');
    },
  });
  cy.get(`[data-cy=opt-level-${level}]`).click();
  cy.get('[data-cy=opt-role-qa]').click();
  cy.get(`[data-cy=opt-goal-${goal}]`).click();
  cy.get('[data-cy=profile-start]').click();
  cy.get('[data-cy=next]').click();
}

function pick(letter) {
  cy.get(`[data-cy=choice-${letter}]`).click();
  cy.get('[data-cy=next]').click();
}

function downloadedRows() {
  cy.get('[data-cy=veri-indir]').click();
  return cy.get('@blob').then((stub) => stub.lastCall.args[0].text()).then((text) => {
    const [header, ...lines] = text.trim().split('\n');
    const keys = header.split(',');
    return lines.map((l) => Object.fromEntries(l.split(',').map((v, i) => [keys[i], v])));
  });
}

describe('Veri toplama', () => {
  it('normal oyunda veri paneli yok', () => {
    startAs('mid', 'arch', '/');
    ['A', 'A', 'A'].forEach(pick);
    cy.get('[data-cy=ending-title]').should('exist');
    cy.get('[data-cy=veri-paneli]').should('not.exist');
  });

  it('her karar bir satır; girdiler karardan öncesini, etiket seçimi yazar', () => {
    startAs('mid', 'kvkk', '/?veri=1');
    cy.get('[data-cy=tutor-open]').click();
    cy.get('[data-cy=tutor-input]').type('emin değilim');
    cy.get('[data-cy=tutor-send]').click();
    cy.get('[data-cy=tutor-reply]').should('exist');
    cy.get('[data-cy=tutor-close]').click();
    cy.wait(1100); // Karar 1 süresi 0 görünmesin
    pick('B');
    pick('A');
    pick('B');

    downloadedRows().then((rows) => {
      expect(rows).to.have.length(3);
      expect(rows[0].oturum).to.match(/^[0-9a-f]{8}$/);
      expect(new Set(rows.map((r) => r.oturum)).size).to.equal(1);
      expect(rows.map((r) => r.sahne_no)).to.deep.equal(['1', '2', '3']);
      expect(rows.map((r) => r.seviye)).to.deep.equal(['1', '1', '1']);
      expect(rows.map((r) => r.hedef_eslesiyor)).to.deep.equal(['0', '0', '1']);
      expect(rows.map((r) => r.riskli_secim)).to.deep.equal(['1', '0', '1']);
      expect(rows.map((r) => r.onceki_riskli_sayisi)).to.deep.equal(['0', '1', '1']);
      expect(rows.map((r) => r.onceki_tutor_sayisi)).to.deep.equal(['0', '1', '1']);
      expect(Number(rows[0].onceki_karar_suresi_sn)).to.equal(0);
      expect(Number(rows[1].onceki_karar_suresi_sn)).to.be.greaterThan(1);
      expect(rows.every((r) => r.sure_doldu === '0' && r.kaynak === 'gercek')).to.equal(true);
    });
  });

  it('süre dolunca satır işaretlenir', () => {
    cy.clock();
    startAs('pro', 'arch', '/?veri=1');
    cy.tick(61000);
    cy.get('[data-cy=timeout-badge]').should('exist');
    cy.get('[data-cy=next]').click();
    pick('A');
    pick('A');
    downloadedRows().then((rows) => {
      expect(rows.map((r) => r.sure_doldu)).to.deep.equal(['1', '0', '0']);
      expect(rows[0].riskli_secim).to.equal('1');
    });
  });

  it('CSV gerçekten iner', () => {
    const file = 'cypress/downloads/oturumlar-indirilen.csv';
    cy.exec(`node -e "require('fs').rmSync('${file}',{force:true})"`);
    cy.visit('/?veri=1');
    cy.get('[data-cy=opt-level-mid]').click();
    cy.get('[data-cy=opt-role-qa]').click();
    cy.get('[data-cy=opt-goal-arch]').click();
    cy.get('[data-cy=profile-start]').click();
    cy.get('[data-cy=next]').click();
    ['A', 'B', 'A'].forEach(pick);
    cy.get('[data-cy=veri-indir]').click();
    cy.readFile(file).then((text) => {
      const lines = text.trim().split('\n');
      expect(lines).to.have.length(4);
      expect(lines[0]).to.equal('oturum,sahne_no,seviye,hedef_eslesiyor,onceki_karar_suresi_sn,onceki_riskli_sayisi,onceki_tutor_sayisi,sure_doldu,riskli_secim,kaynak');
    });
  });

  it('Baştan oyna yeni oturum kimliği açar, satırlar birikir', () => {
    startAs('new', 'test', '/?veri=1');
    ['A', 'A', 'A'].forEach(pick);
    cy.get('[data-cy=restart]').click();
    cy.get('[data-cy=opt-level-new]').click();
    cy.get('[data-cy=opt-role-qa]').click();
    cy.get('[data-cy=opt-goal-test]').click();
    cy.get('[data-cy=profile-start]').click();
    cy.get('[data-cy=next]').click();
    ['B', 'B', 'B'].forEach(pick);
    downloadedRows().then((rows) => {
      expect(rows).to.have.length(6);
      expect(new Set(rows.map((r) => r.oturum)).size).to.equal(2);
    });
  });
});

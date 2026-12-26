/// <reference types="cypress" />
/// <reference types="@testing-library/cypress" />
/// <reference path="../support/index.d.ts" />

describe('Staking tab', () => {
  beforeEach('Navigates to Staking tab', () => {
    cy.dataCy('NavigationTabs')
      .contains('Staking')
      .click()

    cy.contains('Staking balance').should('be.visible')
    cy.contains('Current Delegation').should('be.visible')
    cy.contains('Staking and Rewards History').should('be.visible')
    cy.contains('Delegate Stake')
      .as('DelegateAccordion')
      .should('be.visible')

    // expand delegation card if it is hidden
    cy.dataCy('DelegateButton')
      .as('DelegateButton')
      .then(($button) => {
        // @ts-ignore: Is exists for a jquery button
        if (!$button.is(':visible')) {
          cy.get('@DelegateAccordion').click()
        }
      })
  })

  it('Validate invalid stake pool id', () => {
    const poolId = 'invalid_id'
    cy.dataCy('PoolDelegationTextField')
      .should('be.visible')
      .invoke('val')
      .should('match', /^[0-9a-f]{56}$/)
    cy.dataCy('PoolDelegationTextField').clear().type(poolId)

    cy.contains(/Enter a valid (ticker or )?stakepool id\./).should('be.visible')
    cy.get('@DelegateButton')
      .should('be.disabled')
      .and('be.visible')
  })

  it('Delegate to a valid pool', () => {
    const poolId = '04c60c78417132a195cbb74975346462410f72612952a7c4ade7e438'
    cy.dataCy('PoolDelegationTextField')
      .should('be.visible')
      .clear()
      .type(poolId)

    cy.get('@DelegateButton').should('be.enabled')
    cy.dataCy('DelegateFeeAmount')
      .should('be.visible')
      .invoke('text')
      .then(parseFloat)
      .as('FeeAmount')
      .should('be.gt', 0.1)
    cy.get('@DelegateButton').click()

    cy.contains('Delegation review').should('be.visible')
    cy.contains(poolId).should('be.visible')
    cy.contains('Confirm Transaction').click()

    cy.contains('Submitting transaction...').should('be.visible')
    cy.contains('Reloading wallet...').should('be.visible')
    cy.contains('Reloading wallet...').should('not.exist')
  })
})

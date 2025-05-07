// Function to promote an item
const promoteItem = (promotionTag: string) => {
  cy.dataCy("select_item").should("be.visible").first().click();
  cy.dataCy("promote_item_button").should("be.visible").click();
  cy.dataCy("input_promotion_tag")
    .should("be.visible")
    .clear()
    .type(promotionTag);
  cy.dataCy("confirm_modal").should("be.visible");
  cy.dataCy("confirm_promote_item").should("be.visible").click();
  cy.dataCy("success_toast").should("be.visible");
};

// Function to cancel promotion of an item
const cancelPromotion = () => {
  cy.dataCy("select_item").should("be.visible").first().click();
  cy.dataCy("cancel_promotion_button").should("be.visible").click();
  cy.dataCy("confirm_modal").should("be.visible");
  cy.dataCy("confirm_canel_promotion").should("be.visible").click();
  cy.dataCy("success_toast").should("be.visible");
};
describe("Promote and cancel promotion of items", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });

  describe("When user want to promote and cancel promotion of items", () => {
    it("Create category preptime", () => {
      // visit the items page
      cy.visit("/dashboard/items");
      // select filter
      cy.dataCy("items_useSelectStyle").should("be.visible").click();
      // select promoted item
      cy.dataCy("select_item_2").should("be.visible").click();
      cy.dataCy("select_item_2").should("be.visible").click();
      cy.wait(1000);
      // select product
      cy.get("body").then(($body) => {
        if ($body.find('[data-cy="select_item"]').length > 0) {
          cancelPromotion();
          // select filter
          cy.dataCy("items_useSelectStyle").click();
          // select promoted item
          cy.dataCy("select_item_2").should("be.visible").click();
          promoteItem("This is test promotion");
        } else {
          // select product
          cy.dataCy("items_useSelectStyle").click();
          // select promoted item
          cy.dataCy("select_item_2").should("be.visible").click();
          promoteItem("This is test promotion");
          //cancel promotion
          // select filter
          cy.dataCy("items_useSelectStyle").click();
          // select promoted item
          cy.dataCy("select_item_2").should("be.visible").click();
          cy.wait(1000);
          cancelPromotion();
        }
      });
    });
  });
});

export {};

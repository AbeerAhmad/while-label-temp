describe("Banners", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });
  describe("Delete all existing banner", () => {
    it("should deleet all existing banner", () => {
      // visit the banners page
      cy.visit("/dashboard/banners");
      cy.wait(5000);
      cy.get("body").then(($body) => {
        if ($body.find('[data-cy="banner_menu"]').length > 0) {
          // click on trigger menu
          cy.dataCy("banner_menu").each(() => {
            cy.dataCy("banner_menu").first().click();
            // click on edit button
            cy.dataCy("delete_banner_0").click();
            // modal should be visible
            cy.dataCy("confirm_modal").should("be.visible");
            // click on submit button
            cy.dataCy("confirm_delete_banner").should("be.visible").click();
            // success toast should appear
            cy.dataCy("success_toast").should("be.visible");
          });
        }
      });
    });
  });
  describe("When user clicks on create button for announcement banner", () => {
    it("create announcement banner", () => {
      // visit the banners page
      cy.visit("/dashboard/banners");
      // click on Add banner button
      cy.dataCy("create_banner_btn").click();
      // modal should be visible
      cy.dataCy("modal").should("be.visible");
      // input message
      cy.dataCy("textarea_message")
        .should("be.visible")
        .clear()
        .type("This is test banner for announcement");
      cy.dataCy("location_0").should("be.visible").click();
      // click on submit button
      cy.dataCy("submit_banner").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
    it("edit announcement banner", () => {
      // visit the banners page
      cy.visit("/dashboard/banners");
      // click on trigger menu
      cy.dataCy("banner_menu").first().click();
      // click on edit button
      cy.dataCy("edit_banner_0").click();
      // modal should be visible
      cy.dataCy("modal").should("be.visible");
      // input message
      cy.dataCy("textarea_message")
        .should("be.visible")
        .clear()
        .type("This is edit test banner for announcement");
      cy.dataCy("banner_all_location").should("be.visible").click();
      // click on submit button
      cy.dataCy("submit_banner").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
    it("delete announcement banner", () => {
      // visit the banners page
      cy.visit("/dashboard/banners");
      // click on trigger menu
      cy.dataCy("banner_menu").first().click();
      // click on edit button
      cy.dataCy("delete_banner_0").click();
      //modal should be visible
      cy.dataCy("confirm_modal").should("be.visible");
      // click on submit button
      cy.dataCy("confirm_delete_banner").should("be.visible").click();
    });
  });
  describe("When user clicks on create button for pop-up banner", () => {
    it("create announcement banners", () => {
      // visit the banners page
      cy.visit("/dashboard/banners");
      // click on Add banner button
      cy.dataCy("create_banner_btn").click();
      // create modal should be visible
      cy.dataCy("modal").should("be.visible");
      // create modal should be visible
      cy.dataCy("select_type").should("be.visible").click();
      // create modal should be visible
      cy.dataCy("select_item_1").should("be.visible").click();
      // input message
      cy.dataCy("textarea_message")
        .should("be.visible")
        .clear()
        .type("This is test banner for pop-up");
      cy.dataCy("location_0").should("be.visible").click();
      // click on submit button
      cy.dataCy("submit_banner").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
    it("edit pop-up banner", () => {
      // visit the banners page
      cy.visit("/dashboard/banners");
      // click on trigger menu
      cy.dataCy("banner_menu").first().click();
      // click on edit button
      cy.dataCy("edit_banner_0").click();
      // modal should be visible
      cy.dataCy("modal").should("be.visible");
      // input message
      cy.dataCy("textarea_message")
        .should("be.visible")
        .clear()
        .type("This is edit test banner for discount");
      cy.dataCy("banner_all_location").should("be.visible").click();
      // click on submit button
      cy.dataCy("submit_banner").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
    it("delete pop-up banner", () => {
      // visit the banners page
      cy.visit("/dashboard/banners");
      // click on trigger menu
      cy.dataCy("banner_menu").first().click();
      // click on edit button
      cy.dataCy("delete_banner_0").click();
      // modal should be visible
      cy.dataCy("confirm_modal").should("be.visible");
      // click on submit button
      cy.dataCy("confirm_delete_banner").should("be.visible").click();
    });
  });
  describe("When user clicks on create button for discount banner", () => {
    it("create announcement banners", () => {
      // visit the banners page
      cy.visit("/dashboard/banners");
      // click on Add banner button
      cy.dataCy("create_banner_btn").click();
      // create modal should be visible
      cy.dataCy("modal").should("be.visible");
      // create modal should be visible
      cy.dataCy("select_type").should("be.visible").click();
      // create modal should be visible
      cy.dataCy("select_item_2").should("be.visible").click();
      // input message
      cy.dataCy("textarea_message")
        .should("be.visible")
        .clear()
        .type("This is test banner for discount");
      cy.dataCy("location_0").should("be.visible").click();
      // click on submit button
      cy.dataCy("submit_banner").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
    it("edit discount banner", () => {
      // visit the banners page
      cy.visit("/dashboard/banners");
      // click on trigger menu
      cy.dataCy("banner_menu").first().click();
      // click on edit button
      cy.dataCy("edit_banner_0").click();
      // modal should be visible
      cy.dataCy("modal").should("be.visible");
      // input message
      cy.dataCy("textarea_message")
        .should("be.visible")
        .clear()
        .type("This is edit test banner for discount");
      cy.dataCy("banner_all_location").should("be.visible").click();
      // click on submit button
      cy.dataCy("submit_banner").should("be.visible").click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
    it("delete discount banner", () => {
      // visit the banners page
      cy.visit("/dashboard/banners");
      // click on trigger menu
      cy.dataCy("banner_menu").first().click();
      // click on edit button
      cy.dataCy("delete_banner_0").click();
      // modal should be visible
      cy.dataCy("confirm_modal").should("be.visible");
      // click on submit button
      cy.dataCy("confirm_delete_banner").should("be.visible").click();
    });
  });
});

export {};

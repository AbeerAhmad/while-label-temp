describe("Subscription plans page", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
  });

  describe("Creating a subscription plan", () => {
    it("Create subscription plan with free & discount items", () => {
      // visit the coupons page
      cy.visit("/dashboard/subscription-plans");

      // click on create coupon button
      cy.dataCy("create_subscription_plan_button").click();

      // Add subscription plan name
      cy.dataCy("subscription_plan_name")
        .should("be.visible")
        .clear()
        .type("cypress subscription plan");

      // Add subscription plan description
      cy.dataCy("subscription_plan_description")
        .should("be.visible")
        .clear()
        .type("cypress subscription plan description");

      // Select subscription plan frequency
      cy.dataCy("select_subscription_plan_frequency")
        .should("be.visible")
        .click();
      cy.dataCy("select_item_2").should("be.visible").click();

      // Add subscription plan price
      cy.dataCy("subscription_plan_price")
        .should("be.visible")
        .clear()
        .type("1000");

      // Select subscription plan buffer period
      cy.dataCy("select_subscription_plan_free_rule_buffer_period")
        .should("be.visible")
        .click();
      cy.dataCy("select_item_2").should("be.visible").click();

      // Add subscription max item per buffer period
      cy.dataCy("subscription_plan_free_rule_max_items_per_buffer_period")
        .should("be.visible")
        .clear()
        .type("20");

      // Add subscription max item per day
      cy.dataCy("subscription_plan_free_rule_limit_day_checkbox")
        .should("be.visible")
        .click();

      cy.dataCy("subscription_plan_free_rule_limit_day")
        .should("be.visible")
        .clear()
        .type("150");

      // Add subscription max item per week
      cy.dataCy("subscription_plan_free_rule_limit_week_checkbox")
        .should("be.visible")
        .click();

      cy.dataCy("subscription_plan_free_rule_limit_week")
        .should("be.visible")
        .clear()
        .type("300");

      // Apply discount on modifiers as well
      cy.dataCy("subscription_plan_free_rule_discounted_modifiers_checkbox")
        .should("be.visible")
        .click();

      // Assign free items to subscription plan
      cy.dataCy("subscription_plan_free_rule_assign_items_button")
        .should("be.visible")
        .click();

      cy.dataCy("product_item_0").should("be.visible").click();
      cy.dataCy("product_item_1").should("be.visible").click();

      cy.dataCy("subscription_plan_assign_free_items_success_button")
        .should("be.visible")
        .click();

      // Discounted items

      // Add subscription max Items Per Checkout
      cy.dataCy(
        "subscription_plan_discounted_rule_max_items_per_checkout_input",
      )
        .should("be.visible")
        .clear()
        .type("20");

      // Add subscription max item per day discounted rules
      cy.dataCy("subscription_plan_discounted_rule_max_items_per_day_checkbox")
        .should("be.visible")
        .click();

      cy.dataCy("subscription_plan_discounted_rule_max_items_per_day_input")
        .should("be.visible")
        .clear()
        .type("150");

      // Add subscription apply discount on modifiers discounted rules
      cy.dataCy(
        "subscription_plan_discounted_rule_discounted_modifiers_checkbox",
      )
        .should("be.visible")
        .click();

      // Assign discounted items to subscription plan
      cy.dataCy("subscription_plan_discounted_rule_assign_items_button")
        .should("be.visible")
        .click();

      cy.dataCy("product_item_0").should("be.visible").click();
      cy.dataCy("product_item_0_input").should("be.visible").clear().type("70");
      cy.dataCy("product_item_1").should("be.visible").click();
      cy.dataCy("product_item_1_input").should("be.visible").clear().type("70");

      cy.dataCy("subscription_plan_assign_discounted_items_success_button")
        .should("be.visible")
        .click();

      // click on submit button
      cy.dataCy("create_subscription_plan_success_button")
        .should("be.visible")
        .click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });
  describe("Edit a subscription plan", () => {
    it("Edit subscription plan with free & discount items", () => {
      // visit the coupons page
      cy.visit("/dashboard/subscription-plans");

      // click on create coupon button
      cy.dataCy("subscription_plan_menu_cypress_subscription_plan")
        .should("be.visible")
        .click();

      cy.dataCy("edit_subscription_plan").should("be.visible").click();

      // Add subscription plan name
      cy.dataCy("subscription_plan_name").should("be.visible").type(" edited");

      // Add subscription plan description
      cy.dataCy("subscription_plan_description")
        .should("be.visible")
        .type(" edited");

      // Select subscription plan buffer period
      cy.dataCy("select_subscription_plan_free_rule_buffer_period")
        .should("be.visible")
        .click();
      cy.dataCy("select_item_1").should("be.visible").click();

      // Add subscription max item per buffer period
      cy.dataCy("subscription_plan_free_rule_max_items_per_buffer_period")
        .should("be.visible")
        .clear()
        .type("25");

      cy.dataCy("subscription_plan_free_rule_limit_day")
        .should("be.visible")
        .clear()
        .type("130");

      cy.dataCy("subscription_plan_free_rule_limit_week")
        .should("be.visible")
        .clear()
        .type("350");

      // Apply discount on modifiers as well
      cy.dataCy("subscription_plan_free_rule_discounted_modifiers_checkbox")
        .should("be.visible")
        .click();

      // Assign free items to subscription plan
      cy.dataCy("subscription_plan_free_rule_assign_items_button")
        .should("be.visible")
        .click();

      cy.dataCy("product_item_1").should("be.visible").click();

      cy.dataCy("subscription_plan_assign_free_items_success_button")
        .should("be.visible")
        .click();

      // Discounted items

      // Add subscription max Items Per Checkout
      cy.dataCy(
        "subscription_plan_discounted_rule_max_items_per_checkout_input",
      )
        .should("be.visible")
        .clear()
        .type("30");

      cy.dataCy("subscription_plan_discounted_rule_max_items_per_day_input")
        .should("be.visible")
        .clear()
        .type("200");

      // Assign discounted items to subscription plan
      cy.dataCy("subscription_plan_discounted_rule_assign_items_button")
        .should("be.visible")
        .click();

      cy.dataCy("product_item_0_input").should("be.visible").clear().type("90");
      cy.dataCy("product_item_1_input").should("be.visible").clear().type("90");

      cy.dataCy("subscription_plan_assign_discounted_items_success_button")
        .should("be.visible")
        .click();

      // click on submit button
      cy.dataCy("create_subscription_plan_success_button")
        .should("be.visible")
        .click();
      // success toast should appear
      cy.dataCy("success_toast").should("be.visible");
    });
  });

  describe("deactivate & activate a subscription plan", () => {
    it("activate or deactivate a subscription plan", () => {
      // visit the subscription plans page
      cy.visit("/dashboard/subscription-plans");
      // click the dropdown trigger
      cy.dataCy("subscription_plan_menu_cypress_subscription_plan_edited")
        .should("be.visible")
        .click();
      cy.dataCy("activate_deactivate_subscription_plan")
        .should("be.visible")
        .click();
      cy.dataCy("confirm_update_subscription_plan_status_button")
        .should("be.visible")
        .click();
      cy.dataCy("success_toast").should("be.visible");
    });
  });
  describe("Delete a subscription plan", () => {
    it("Deletes a subscription plan", () => {
      // visit the subscription plans page
      cy.visit("/dashboard/subscription-plans");
      // click the dropdown trigger
      cy.dataCy("subscription_plan_menu_cypress_subscription_plan_edited")
        .should("be.visible")
        .click();
      cy.dataCy("delete_subscription_plan").should("be.visible").click();

      cy.dataCy("confirm_delete_subscription_plan_button")
        .should("be.visible")
        .click();

      cy.dataCy("success_toast").should("be.visible");
    });
  });
});

export {};

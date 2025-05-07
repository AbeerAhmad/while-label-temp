describe("App customization", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test and cache the session
    cy.login();
    cy.visit("/dashboard/advance-studio");
    // Check that the home tab is visible
    cy.dataCy("home").should("be.visible").contains("Home", { timeout: 20000 });
    cy.wait(3000);
  });
  afterEach(() => {
    // click on the save button
    cy.dataCy("theme_save").should("be.visible").click();
    // success toast should appear
    cy.dataCy("success_toast").should("be.visible");
    cy.reload();
  });
  describe("When user clicks on home tab", () => {
    it("should update home page in app customization", () => {
      // click on the home tab
      cy.dataCy("home").should("be.visible").click();
      // open hero background  accordion
      cy.dataCy("hero_background").should("be.visible").click();
      // select color type
      cy.dataCy("color_type").should("be.visible").click();
      // set Background color
      cy.dataCy("background_color")
        .should("be.visible")
        .clear()
        .type("#041b34");
      // select Text color
      cy.dataCy("text_color").should("be.visible").clear().type("#f5f1f1");
      // click on the home tab to clode
      cy.dataCy("home").should("be.visible").click();
      // open Greetings accordion
      cy.dataCy("greetings").should("be.visible").click();
      // set Morning greeting
      cy.dataCy("input_morning_greeting")
        .should("be.visible")
        .clear()
        .type("Good morning");
      // set Afternoon greeting
      cy.dataCy("input_afternoon_greeting")
        .should("be.visible")
        .clear()
        .type("Good afternoon");
      // set Evening greeting
      cy.dataCy("input_evening_greeting")
        .should("be.visible")
        .clear()
        .type("Good evening");
      // set Night greeting
      cy.dataCy("input_night_greeting")
        .should("be.visible")
        .clear()
        .type("Good night");
      // close Greetings accordion
      cy.dataCy("greetings").should("be.visible").click();

      // open Subscription accordion
      cy.dataCy("subscription").should("be.visible").click();
      // set subscription button value
      cy.dataCy("input_subscription")
        .should("be.visible")
        .clear()
        .type("Subscribe and save");
      // close Subscription accordion
      cy.dataCy("subscription").should("be.visible").click();

      // open Order it again accordion
      cy.dataCy("order_it_again").should("be.visible").click();
      // set Order it again button value
      cy.dataCy("input_order_it_again")
        .should("be.visible")
        .clear()
        .type("Order it Again");
      // close Order it again accordion
      cy.dataCy("order_it_again").should("be.visible").click();
      // open Favorites accordion
      cy.dataCy("favorites").should("be.visible").click();
      // set favorites section title
      cy.dataCy("input_favorites")
        .should("be.visible")
        .clear()
        .type("Favorites");
      // close Favorites accordion
      cy.dataCy("favorites").should("be.visible").click();
      // open Gift Card accordion
      cy.dataCy("gift_card").should("be.visible").click();
      // set gift Card title
      cy.dataCy("input_gift_card_title")
        .should("be.visible")
        .clear()
        .type("Gift Card");
      // set gift Card sub heading
      cy.dataCy("input_gift_card_sub_heading")
        .should("be.visible")
        .clear()
        .type(
          "Link your cherished individuals with the things they love most.",
        );
      // close Gift Card accordion
      cy.dataCy("gift_card").should("be.visible").click();
      // open Our Community accordion
      cy.dataCy("our_community").should("be.visible").click();
      // set our Community title
      cy.dataCy("input_our_community_title")
        .should("be.visible")
        .clear()
        .type("Our community");
      // set our Community sub heading
      cy.dataCy("input_our_community_sub_heading")
        .should("be.visible")
        .clear()
        .type("There is no love sincerer than the love of food.");

      //Open style blok
      cy.dataCy("home_tab_style").should("be.visible").click();
      // set Brand color
      cy.dataCy("brand_color").should("be.visible").clear().type("#740303");
    });
  });
  describe("When user clicks on order tab", () => {
    it("should update order page layout", () => {
      // click on the home tab
      cy.dataCy("order").should("be.visible").click();
      // click on the use this template
      cy.dataCy("use_this_template").should("be.visible").first().click();
      //Open style blok
      cy.dataCy("order_tab_style").should("be.visible").click();
      // set Brand color
      cy.dataCy("brand_color").should("be.visible").clear().type("#740303");
    });
  });
  describe("When user clicks on onboarding setup", () => {
    it("should update onboarding config", () => {
      // click on the onboarding tab
      cy.dataCy("onboarding_setup").should("be.visible").click();
      // Choose category
      cy.dataCy("select_onboarding_category")
        .should("be.visible")
        .first()
        .click();
      //Select category
      cy.dataCy("select_item_3").should("be.visible").click();
      // set Slide 1 title
      cy.dataCy("input_onboarding_slide_0_title")
        .should("be.visible")
        .clear()
        .type("Order ahead");
      // set Slide 1 body
      cy.dataCy("textarea_onboarding_slide_0_body")
        .should("be.visible")
        .clear()
        .type(
          "Finding your nearest location and placing an order is easier than ever",
        );

      //Select Second slide
      cy.dataCy("onboarding_slide_2").should("be.visible").click();
      // set Slide 1 title
      cy.dataCy("input_onboarding_slide_1_title")
        .should("be.visible")
        .clear()
        .type("Get rewards");
      // set Slide 1 body
      cy.dataCy("textarea_onboarding_slide_1_body")
        .should("be.visible")
        .clear()
        .type(
          "Keep track of your loyalty points balance as well as any rewards currently stored in your wallet for redemption",
        );

      //Select thrid slide
      cy.dataCy("onboarding_slide_3").should("be.visible").click();
      // set Slide 1 title
      cy.dataCy("input_onboarding_slide_2_title")
        .should("be.visible")
        .clear()
        .type("Be a regular");
      // set Slide 1 body
      cy.dataCy("textarea_onboarding_slide_2_body")
        .should("be.visible")
        .clear()
        .type(
          "View your order history and 'order again' with the tap of a button",
        );
    });
  });
  describe("When user clicks on floating button tab", () => {
    it("should update loader text in app customization", () => {
      // click on the fulfillment instruction tab
      cy.dataCy("floating_button").should("be.visible").click();
      // select heading and insert new data
      cy.dataCy("input_order_button_text").clear().type("Checkout");
      // set Background color
      cy.dataCy("background_color")
        .should("be.visible")
        .clear()
        .type("#0171EA");
      // set Text color
      cy.dataCy("text_color").should("be.visible").clear().type("#FFFFFF");
      // set Icon color
      cy.dataCy("icon_color").should("be.visible").clear().type("#FFFFFF");
    });
  });
  describe("When user clicks on loader tab", () => {
    it("should update loader text in app customization", () => {
      // click on the fulfillment instruction tab
      cy.dataCy("loader").should("be.visible").click();

      // open instruction accordion
      cy.dataCy("checkout_loader").should("be.visible").click();
      // select heading and insert new data
      cy.dataCy("order_loader_text").clear().type("Calculating your order");

      // select heading and insert new data
      cy.dataCy("payment_loader_text")
        .clear()
        .type("Processing your payment, please wait...");
    });
  });
  describe("When user clicks on fulfillment instruction tab", () => {
    it("should update fulfillment instruction in app customization", () => {
      // click on the fulfillment instruction tab
      cy.dataCy("fulfillment_instruction").should("be.visible").click();

      // open instruction accordion
      cy.dataCy("instructions").should("be.visible").click();
      // select heading and insert new data
      cy.dataCy("pickup_heading").clear().type("Pick up in store");

      // select heading and insert new data
      cy.dataCy("pickup_body")
        .clear()
        .type(
          "Head to the counter in-store and ask the barista for your order. State your name for proper identification.",
        );

      // click on the delivery instruction tab
      cy.dataCy("delivery_tab").should("be.visible").click();

      // select heading and insert new data
      cy.dataCy("delivery_heading").clear().type("Order on its way");

      // select heading and insert new data
      cy.dataCy("delivery_body")
        .clear()
        .type(
          "Kindly ensure that you are available at the provided delivery address.",
        );
    });
  });
});

export {};

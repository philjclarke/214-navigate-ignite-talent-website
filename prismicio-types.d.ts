import type * as prismic from "@prismicio/client";

type Simplify<T> = { [KeyType in keyof T]: T[KeyType] };


type PickContentRelationshipFieldData<
	TRelationship extends prismic.CustomTypeModelFetchCustomTypeLevel1 | prismic.CustomTypeModelFetchCustomTypeLevel2 | prismic.CustomTypeModelFetchGroupLevel1 | prismic.CustomTypeModelFetchGroupLevel2,
	TData extends Record<string, prismic.AnyRegularField | prismic.GroupField | prismic.NestedGroupField | prismic.SliceZone>,
	TLang extends string
> = |
	// Content relationship fields
	{
		[TSubRelationship in Extract<
			TRelationship["fields"][number], prismic.CustomTypeModelFetchContentRelationshipLevel1
		> as TSubRelationship["id"]]:
			ContentRelationshipFieldWithData<TSubRelationship["customtypes"], TLang>;
	} &
	// Group
	{
		[TGroup in Extract<
			TRelationship["fields"][number], prismic.CustomTypeModelFetchGroupLevel1 | prismic.CustomTypeModelFetchGroupLevel2
		> as TGroup["id"]]:
			TData[TGroup["id"]] extends prismic.GroupField<infer TGroupData>
				? prismic.GroupField<PickContentRelationshipFieldData<TGroup, TGroupData, TLang>>
				: never
	} &
	// Other fields
	{
		[TFieldKey in Extract<TRelationship["fields"][number], string>]:
			TFieldKey extends keyof TData ? TData[TFieldKey] : never;
	};

type ContentRelationshipFieldWithData<
	TCustomType extends readonly (prismic.CustomTypeModelFetchCustomTypeLevel1 | string)[] | readonly (prismic.CustomTypeModelFetchCustomTypeLevel2 | string)[],
	TLang extends string = string
> = {
	[ID in Exclude<TCustomType[number], string>["id"]]:
		prismic.ContentRelationshipField<
			ID,
			TLang,
			PickContentRelationshipFieldData<
				Extract<TCustomType[number], { id: ID }>,
				Extract<prismic.Content.AllDocumentTypes, { type: ID }>["data"],
				TLang
			>
		>
}[Exclude<TCustomType[number], string>["id"]];

/**
 * Item in *Market → Products (in the order shown; hidden until published)*
 */
export interface MarketDocumentDataProductsItem {
	/**
	 * Product field in *Market → Products (in the order shown; hidden until published)*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: market.products[].product
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	product: ContentRelationshipFieldWithData<[{"id":"product","fields":["name","headline","summary"]}]>;
}

/**
 * Content for Market documents
 */
interface MarketDocumentData {
	/**
	 * Name field in *Market*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: market.name
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	name: prismic.KeyTextField;
	
	/**
	 * Headline field in *Market*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: market.headline
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	headline: prismic.KeyTextField;
	
	/**
	 * Introduction field in *Market*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: market.intro
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	intro: prismic.RichTextField;
	
	/**
	 * Products (in the order shown; hidden until published) field in *Market*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: market.products[]
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	products: prismic.GroupField<Simplify<MarketDocumentDataProductsItem>>;/**
	 * Heading field in *Market*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: market.note_heading
	 * - **Tab**: Dated note
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	note_heading: prismic.KeyTextField;
	
	/**
	 * Text with figures (hidden until an expiry date is set) field in *Market*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: market.note_text
	 * - **Tab**: Dated note
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	note_text: prismic.RichTextField;
	
	/**
	 * Expires: the last day the figures may show. Set it once they have been checked field in *Market*
	 *
	 * - **Field Type**: Date
	 * - **Placeholder**: *None*
	 * - **API ID Path**: market.note_expires
	 * - **Tab**: Dated note
	 * - **Documentation**: https://prismic.io/docs/fields/date
	 */
	note_expires: prismic.DateField;
	
	/**
	 * Text after it expires field in *Market*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: market.note_fallback
	 * - **Tab**: Dated note
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	note_fallback: prismic.RichTextField;
	
	/**
	 * Official source field in *Market*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: market.note_link
	 * - **Tab**: Dated note
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	note_link: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;/**
	 * Title in search results field in *Market*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: market.meta_title
	 * - **Tab**: Search
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_title: prismic.KeyTextField;
	
	/**
	 * Description in search results field in *Market*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: market.meta_description
	 * - **Tab**: Search
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_description: prismic.KeyTextField;
}

/**
 * Market document from Prismic
 *
 * - **API ID**: `market`
 * - **Repeatable**: `true`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type MarketDocument<Lang extends string = string> = prismic.PrismicDocumentWithUID<Simplify<MarketDocumentData>, "market", Lang>;

/**
 * Item in *Package → Show the price panel on these market pages*
 */
export interface PackageDocumentDataMarketsItem {
	/**
	 * Market field in *Package → Show the price panel on these market pages*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.markets[].market
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	market: ContentRelationshipFieldWithData<[{"id":"market","fields":["name"]}]>;
}

/**
 * Item in *Package → Options to compare*
 */
export interface PackageDocumentDataOptionsItem {
	/**
	 * Name field in *Package → Options to compare*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.options[].name
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	name: prismic.KeyTextField;
	
	/**
	 * Text field in *Package → Options to compare*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.options[].text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text: prismic.RichTextField;
}

/**
 * Content for Package documents
 */
interface PackageDocumentData {
	/**
	 * Name field in *Package*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.name
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	name: prismic.KeyTextField;
	
	/**
	 * Headline field in *Package*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.headline
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	headline: prismic.KeyTextField;
	
	/**
	 * Introduction field in *Package*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.intro
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	intro: prismic.RichTextField;
	
	/**
	 * Summary, for the list of ways to buy field in *Package*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.summary
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	summary: prismic.KeyTextField;
	
	/**
	 * The question we ask buyers (shown in the enquiry form) field in *Package*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.question
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	question: prismic.KeyTextField;
	
	/**
	 * Show the price panel on these market pages field in *Package*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.markets[]
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	markets: prismic.GroupField<Simplify<PackageDocumentDataMarketsItem>>;/**
	 * Price (approved wording only) field in *Package*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.price
	 * - **Tab**: Price
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	price: prismic.KeyTextField;
	
	/**
	 * Line under the price field in *Package*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.price_note
	 * - **Tab**: Price
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	price_note: prismic.KeyTextField;
	
	/**
	 * Button for a tailored price field in *Package*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.price_action
	 * - **Tab**: Price
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	price_action: prismic.KeyTextField;/**
	 * Heading field in *Package*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.comparison_heading
	 * - **Tab**: Comparison
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	comparison_heading: prismic.KeyTextField;
	
	/**
	 * Wording of the link down to it field in *Package*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.comparison_link
	 * - **Tab**: Comparison
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	comparison_link: prismic.KeyTextField;
	
	/**
	 * Options to compare field in *Package*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.options[]
	 * - **Tab**: Comparison
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	options: prismic.GroupField<Simplify<PackageDocumentDataOptionsItem>>;/**
	 * Title in search results field in *Package*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.meta_title
	 * - **Tab**: Search
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_title: prismic.KeyTextField;
	
	/**
	 * Description in search results field in *Package*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: package.meta_description
	 * - **Tab**: Search
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_description: prismic.KeyTextField;
}

/**
 * Package document from Prismic
 *
 * - **API ID**: `package`
 * - **Repeatable**: `true`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type PackageDocument<Lang extends string = string> = prismic.PrismicDocumentWithUID<Simplify<PackageDocumentData>, "package", Lang>;

type PageDocumentDataSlicesSlice = HeroSlice | TextSlice | BuyingOptionsSlice | ProductCatalogueSlice | MissionSlice | ExampleJourneySlice | EnquiryPanelSlice | SampleReportSlice | ExampleLibrarySlice | CampaignPlannerSlice | StudentStoriesSlice | PointsSlice | StudentQuestionSlice | SubscribeSlice | PartnerApplicationSlice

/**
 * Content for Page documents
 */
interface PageDocumentData {
	/**
	 * Name in the breadcrumb trail field in *Page*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: page.nav_label
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	nav_label: prismic.KeyTextField;
	
	/**
	 * Slice Zone field in *Page*
	 *
	 * - **Field Type**: Slice Zone
	 * - **Placeholder**: *None*
	 * - **API ID Path**: page.slices[]
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/slices
	 */
	slices: prismic.SliceZone<PageDocumentDataSlicesSlice>;/**
	 * Meta Title field in *Page*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: A title of the page used for social media and search engines
	 * - **API ID Path**: page.meta_title
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_title: prismic.KeyTextField;
	
	/**
	 * Meta Description field in *Page*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: A brief summary of the page
	 * - **API ID Path**: page.meta_description
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_description: prismic.KeyTextField;
	
	/**
	 * Meta Image field in *Page*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: page.meta_image
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	meta_image: prismic.ImageField<never>;
}

/**
 * Page document from Prismic
 *
 * - **API ID**: `page`
 * - **Repeatable**: `true`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type PageDocument<Lang extends string = string> = prismic.PrismicDocumentWithUID<Simplify<PageDocumentData>, "page", Lang>;

/**
 * Item in *Product → Campaign example: what the student does, step by step*
 */
export interface ProductDocumentDataCampaignStepsItem {
	/**
	 * Step field in *Product → Campaign example: what the student does, step by step*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.campaign_steps[].title
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	title: prismic.KeyTextField;
	
	/**
	 * What happens field in *Product → Campaign example: what the student does, step by step*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.campaign_steps[].text
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	text: prismic.KeyTextField;
}

/**
 * Item in *Product → Items to tick or choose from*
 */
export interface ProductDocumentDataExampleItemsItem {
	/**
	 * Item field in *Product → Items to tick or choose from*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.example_items[].text
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	text: prismic.KeyTextField;
}

/**
 * Content for Product documents
 */
interface ProductDocumentData {
	/**
	 * Market field in *Product*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.market
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	market: ContentRelationshipFieldWithData<[{"id":"market","fields":["name"]}]>;
	
	/**
	 * Name field in *Product*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.name
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	name: prismic.KeyTextField;
	
	/**
	 * Headline field in *Product*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.headline
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	headline: prismic.KeyTextField;
	
	/**
	 * Introduction (also used on cards) field in *Product*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.summary
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	summary: prismic.KeyTextField;
	
	/**
	 * Button wording field in *Product*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.action
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	action: prismic.KeyTextField;
	
	/**
	 * What you buy field in *Product*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.scope
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	scope: prismic.RichTextField;
	
	/**
	 * How we measure it field in *Product*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.measurement
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	measurement: prismic.RichTextField;
	
	/**
	 * The question we ask buyers (shown in the enquiry form) field in *Product*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.question
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	question: prismic.KeyTextField;/**
	 * Campaign example: title field in *Product*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.campaign_title
	 * - **Tab**: Student example
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	campaign_title: prismic.KeyTextField;
	
	/**
	 * Campaign example: what the student does, step by step field in *Product*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.campaign_steps[]
	 * - **Tab**: Student example
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	campaign_steps: prismic.GroupField<Simplify<ProductDocumentDataCampaignStepsItem>>;
	
	/**
	 * Campaign example: what the buyer sees field in *Product*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.campaign_result
	 * - **Tab**: Student example
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	campaign_result: prismic.KeyTextField;
	
	/**
	 * What the student does field in *Product*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.example
	 * - **Tab**: Student example
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	example: prismic.RichTextField;
	
	/**
	 * Type field in *Product*
	 *
	 * - **Field Type**: Select
	 * - **Placeholder**: *None*
	 * - **Default Value**: Checklist
	 * - **API ID Path**: product.example_kind
	 * - **Tab**: Student example
	 * - **Documentation**: https://prismic.io/docs/fields/select
	 */
	example_kind: prismic.SelectField<"Checklist" | "Choice", "filled">;
	
	/**
	 * Title on the example field in *Product*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.example_title
	 * - **Tab**: Student example
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	example_title: prismic.KeyTextField;
	
	/**
	 * Items to tick or choose from field in *Product*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.example_items[]
	 * - **Tab**: Student example
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	example_items: prismic.GroupField<Simplify<ProductDocumentDataExampleItemsItem>>;
	
	/**
	 * Approved screenshot (replaces the list) field in *Product*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.example_image
	 * - **Tab**: Student example
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	example_image: prismic.ImageField<never>;/**
	 * Title in search results field in *Product*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.meta_title
	 * - **Tab**: Search
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_title: prismic.KeyTextField;
	
	/**
	 * Description in search results field in *Product*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product.meta_description
	 * - **Tab**: Search
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_description: prismic.KeyTextField;
}

/**
 * Product document from Prismic
 *
 * - **API ID**: `product`
 * - **Repeatable**: `true`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type ProductDocument<Lang extends string = string> = prismic.PrismicDocumentWithUID<Simplify<ProductDocumentData>, "product", Lang>;

/**
 * Item in *Settings → Menus (in the order shown) → Links (hidden until their page is published)*
 */
export interface SettingsDocumentDataMenusLinksItem {
	/**
	 * Link field in *Settings → Menus (in the order shown) → Links (hidden until their page is published)*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.menus[].links[].link
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	link: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
	
	/**
	 * Description (optional) field in *Settings → Menus (in the order shown) → Links (hidden until their page is published)*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.menus[].links[].description
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	description: prismic.KeyTextField;
	
	/**
	 * Group heading (optional; same words on each link in the group) field in *Settings → Menus (in the order shown) → Links (hidden until their page is published)*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.menus[].links[].heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	heading: prismic.KeyTextField;
}

/**
 * Item in *Settings → Menus (in the order shown)*
 */
export interface SettingsDocumentDataMenusItem {
	/**
	 * Menu name field in *Settings → Menus (in the order shown)*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.menus[].label
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	label: prismic.KeyTextField;
	
	/**
	 * Links (hidden until their page is published) field in *Settings → Menus (in the order shown)*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.menus[].links[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	links: prismic.NestedGroupField<Simplify<SettingsDocumentDataMenusLinksItem>>;
	
	/**
	 * Featured product field in *Settings → Menus (in the order shown)*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.menus[].feature_link
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	feature_link: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
	
	/**
	 * Featured product: one line field in *Settings → Menus (in the order shown)*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.menus[].feature_text
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	feature_text: prismic.KeyTextField;
	
	/**
	 * Featured product: image (optional) field in *Settings → Menus (in the order shown)*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.menus[].feature_image
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	feature_image: prismic.ImageField<never>;
}

/**
 * Item in *Settings → Footer links (hidden until their page is published)*
 */
export interface SettingsDocumentDataFooterLinksItem {
	/**
	 * Link field in *Settings → Footer links (hidden until their page is published)*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.footer_links[].link
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	link: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
}

/**
 * Content for Settings documents
 */
interface SettingsDocumentData {
	/**
	 * Menus (in the order shown) field in *Settings*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.menus[]
	 * - **Tab**: Menus
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	menus: prismic.GroupField<Simplify<SettingsDocumentDataMenusItem>>;/**
	 * Main action (Build Your Audience) field in *Settings*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.primary_action
	 * - **Tab**: Actions
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	primary_action: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
	
	/**
	 * Second action (Talk to Us) field in *Settings*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.secondary_action
	 * - **Tab**: Actions
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	secondary_action: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
	
	/**
	 * Customer login (leave empty until the portal is live) field in *Settings*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.login_link
	 * - **Tab**: Actions
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	login_link: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;/**
	 * Footer links (hidden until their page is published) field in *Settings*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.footer_links[]
	 * - **Tab**: Footer
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	footer_links: prismic.GroupField<Simplify<SettingsDocumentDataFooterLinksItem>>;
	
	/**
	 * Company details (approved wording only) field in *Settings*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.company_details
	 * - **Tab**: Footer
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	company_details: prismic.RichTextField;
}

/**
 * Settings document from Prismic
 *
 * - **API ID**: `settings`
 * - **Repeatable**: `false`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type SettingsDocument<Lang extends string = string> = prismic.PrismicDocumentWithoutUID<Simplify<SettingsDocumentData>, "settings", Lang>;

/**
 * Item in *Student story → Steps → Facts, such as the lines of a payslip*
 */
export interface StoryDocumentDataStepsFactsItem {
	/**
	 * Label field in *Student story → Steps → Facts, such as the lines of a payslip*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: story.steps[].facts[].label
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	label: prismic.KeyTextField;
	
	/**
	 * Value field in *Student story → Steps → Facts, such as the lines of a payslip*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: story.steps[].facts[].value
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	value: prismic.KeyTextField;
}

/**
 * Item in *Student story → Steps → Choices (leave empty for a step with nothing to choose)*
 */
export interface StoryDocumentDataStepsOptionsItem {
	/**
	 * Choice field in *Student story → Steps → Choices (leave empty for a step with nothing to choose)*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: story.steps[].options[].text
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	text: prismic.KeyTextField;
	
	/**
	 * Feedback when chosen field in *Student story → Steps → Choices (leave empty for a step with nothing to choose)*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: story.steps[].options[].feedback
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	feedback: prismic.KeyTextField;
}

/**
 * Item in *Student story → Steps → Only show to buyers of these products (leave empty to show to everyone)*
 */
export interface StoryDocumentDataStepsProductsItem {
	/**
	 * Product field in *Student story → Steps → Only show to buyers of these products (leave empty to show to everyone)*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: story.steps[].products[].product
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	product: ContentRelationshipFieldWithData<[{"id":"product","fields":["name"]}]>;
}

/**
 * Item in *Student story → Steps*
 */
export interface StoryDocumentDataStepsItem {
	/**
	 * Title field in *Student story → Steps*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: story.steps[].title
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	title: prismic.KeyTextField;
	
	/**
	 * Text field in *Student story → Steps*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: story.steps[].text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text: prismic.RichTextField;
	
	/**
	 * Facts, such as the lines of a payslip field in *Student story → Steps*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: story.steps[].facts[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	facts: prismic.NestedGroupField<Simplify<StoryDocumentDataStepsFactsItem>>;
	
	/**
	 * Choices (leave empty for a step with nothing to choose) field in *Student story → Steps*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: story.steps[].options[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	options: prismic.NestedGroupField<Simplify<StoryDocumentDataStepsOptionsItem>>;
	
	/**
	 * What the buyer sees field in *Student story → Steps*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: story.steps[].buyer_note
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	buyer_note: prismic.KeyTextField;
	
	/**
	 * Only show to buyers of these products (leave empty to show to everyone) field in *Student story → Steps*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: story.steps[].products[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	products: prismic.NestedGroupField<Simplify<StoryDocumentDataStepsProductsItem>>;
}

/**
 * Content for Student story documents
 */
interface StoryDocumentData {
	/**
	 * Market field in *Student story*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: story.market
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	market: ContentRelationshipFieldWithData<[{"id":"market","fields":["name"]}]>;
	
	/**
	 * Title field in *Student story*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: story.title
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	title: prismic.KeyTextField;
	
	/**
	 * Steps field in *Student story*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: story.steps[]
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	steps: prismic.GroupField<Simplify<StoryDocumentDataStepsItem>>;
}

/**
 * Student story document from Prismic
 *
 * - **API ID**: `story`
 * - **Repeatable**: `true`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type StoryDocument<Lang extends string = string> = prismic.PrismicDocumentWithoutUID<Simplify<StoryDocumentData>, "story", Lang>;

export type AllDocumentTypes = MarketDocument | PackageDocument | PageDocument | ProductDocument | SettingsDocument | StoryDocument;

/**
 * Item in *BuyingOptions → Default → Primary → Ways to buy*
 */
export interface BuyingOptionsSliceDefaultPrimaryOptionsItem {
	/**
	 * Name field in *BuyingOptions → Default → Primary → Ways to buy*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: buying_options.default.primary.options[].name
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	name: prismic.KeyTextField;
	
	/**
	 * Text field in *BuyingOptions → Default → Primary → Ways to buy*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: buying_options.default.primary.options[].text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text: prismic.RichTextField;
	
	/**
	 * Link (the option is hidden until this page is published) field in *BuyingOptions → Default → Primary → Ways to buy*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: buying_options.default.primary.options[].link
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	link: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
}

/**
 * Primary content in *BuyingOptions → Default → Primary*
 */
export interface BuyingOptionsSliceDefaultPrimary {
	/**
	 * Heading (optional) field in *BuyingOptions → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: buying_options.default.primary.heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	heading: prismic.KeyTextField;
	
	/**
	 * Ways to buy field in *BuyingOptions → Default → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: buying_options.default.primary.options[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	options: prismic.GroupField<Simplify<BuyingOptionsSliceDefaultPrimaryOptionsItem>>;
}

/**
 * Default variation for BuyingOptions Slice
 *
 * - **API ID**: `default`
 * - **Description**: Ways to buy. Published packages are shown below them with their price.
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type BuyingOptionsSliceDefault = prismic.SharedSliceVariation<"default", Simplify<BuyingOptionsSliceDefaultPrimary>, never>;

/**
 * Slice variation for *BuyingOptions*
 */
type BuyingOptionsSliceVariation = BuyingOptionsSliceDefault

/**
 * BuyingOptions Shared Slice
 *
 * - **API ID**: `buying_options`
 * - **Description**: *None*
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type BuyingOptionsSlice = prismic.SharedSlice<"buying_options", BuyingOptionsSliceVariation>;

/**
 * Item in *CampaignPlanner → Default → Primary → Purposes → Components to choose from*
 */
export interface CampaignPlannerSliceDefaultPrimaryGroupsComponentsItem {
	/**
	 * Component field in *CampaignPlanner → Default → Primary → Purposes → Components to choose from*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: campaign_planner.default.primary.groups[].components[].name
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	name: prismic.KeyTextField;
}

/**
 * Item in *CampaignPlanner → Default → Primary → Purposes*
 */
export interface CampaignPlannerSliceDefaultPrimaryGroupsItem {
	/**
	 * Purpose field in *CampaignPlanner → Default → Primary → Purposes*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: campaign_planner.default.primary.groups[].name
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	name: prismic.KeyTextField;
	
	/**
	 * Note field in *CampaignPlanner → Default → Primary → Purposes*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: campaign_planner.default.primary.groups[].note
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	note: prismic.KeyTextField;
	
	/**
	 * Components to choose from field in *CampaignPlanner → Default → Primary → Purposes*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: campaign_planner.default.primary.groups[].components[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	components: prismic.NestedGroupField<Simplify<CampaignPlannerSliceDefaultPrimaryGroupsComponentsItem>>;
}

/**
 * Item in *CampaignPlanner → Default → Primary → To confirm before scheduling*
 */
export interface CampaignPlannerSliceDefaultPrimaryChecksItem {
	/**
	 * Item field in *CampaignPlanner → Default → Primary → To confirm before scheduling*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: campaign_planner.default.primary.checks[].text
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	text: prismic.KeyTextField;
}

/**
 * Primary content in *CampaignPlanner → Default → Primary*
 */
export interface CampaignPlannerSliceDefaultPrimary {
	/**
	 * Purposes field in *CampaignPlanner → Default → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: campaign_planner.default.primary.groups[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	groups: prismic.GroupField<Simplify<CampaignPlannerSliceDefaultPrimaryGroupsItem>>;
	
	/**
	 * Heading above what to confirm field in *CampaignPlanner → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: campaign_planner.default.primary.checks_heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	checks_heading: prismic.KeyTextField;
	
	/**
	 * To confirm before scheduling field in *CampaignPlanner → Default → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: campaign_planner.default.primary.checks[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	checks: prismic.GroupField<Simplify<CampaignPlannerSliceDefaultPrimaryChecksItem>>;
	
	/**
	 * Heading above the enquiry form field in *CampaignPlanner → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: campaign_planner.default.primary.enquiry_heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	enquiry_heading: prismic.KeyTextField;
}

/**
 * Default variation for CampaignPlanner Slice
 *
 * - **API ID**: `default`
 * - **Description**: Campaign components to choose from, then an enquiry with the chosen plan
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type CampaignPlannerSliceDefault = prismic.SharedSliceVariation<"default", Simplify<CampaignPlannerSliceDefaultPrimary>, never>;

/**
 * Slice variation for *CampaignPlanner*
 */
type CampaignPlannerSliceVariation = CampaignPlannerSliceDefault

/**
 * CampaignPlanner Shared Slice
 *
 * - **API ID**: `campaign_planner`
 * - **Description**: *None*
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type CampaignPlannerSlice = prismic.SharedSlice<"campaign_planner", CampaignPlannerSliceVariation>;

/**
 * Primary content in *EnquiryPanel → Default → Primary*
 */
export interface EnquiryPanelSliceDefaultPrimary {
	/**
	 * Heading field in *EnquiryPanel → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: enquiry_panel.default.primary.heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	heading: prismic.KeyTextField;
}

/**
 * Default variation for EnquiryPanel Slice
 *
 * - **API ID**: `default`
 * - **Description**: The enquiry form
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type EnquiryPanelSliceDefault = prismic.SharedSliceVariation<"default", Simplify<EnquiryPanelSliceDefaultPrimary>, never>;

/**
 * Slice variation for *EnquiryPanel*
 */
type EnquiryPanelSliceVariation = EnquiryPanelSliceDefault

/**
 * EnquiryPanel Shared Slice
 *
 * - **API ID**: `enquiry_panel`
 * - **Description**: *None*
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type EnquiryPanelSlice = prismic.SharedSlice<"enquiry_panel", EnquiryPanelSliceVariation>;

/**
 * Item in *ExampleJourney → Default → Primary → Frames*
 */
export interface ExampleJourneySliceDefaultPrimaryFramesItem {
	/**
	 * Stage field in *ExampleJourney → Default → Primary → Frames*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.default.primary.frames[].stage
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	stage: prismic.KeyTextField;
	
	/**
	 * What the student does field in *ExampleJourney → Default → Primary → Frames*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.default.primary.frames[].text
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	text: prismic.KeyTextField;
	
	/**
	 * A question they answer (makes this the largest frame) field in *ExampleJourney → Default → Primary → Frames*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.default.primary.frames[].question
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	question: prismic.KeyTextField;
	
	/**
	 * Sample feedback field in *ExampleJourney → Default → Primary → Frames*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.default.primary.frames[].feedback
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	feedback: prismic.KeyTextField;
}

/**
 * Item in *ExampleJourney → Walkthrough → Primary → Frames*
 */
export interface ExampleJourneySliceWalkthroughPrimaryFramesItem {
	/**
	 * Stage field in *ExampleJourney → Walkthrough → Primary → Frames*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.walkthrough.primary.frames[].stage
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	stage: prismic.KeyTextField;
	
	/**
	 * What the student does field in *ExampleJourney → Walkthrough → Primary → Frames*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.walkthrough.primary.frames[].text
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	text: prismic.KeyTextField;
	
	/**
	 * A question they answer field in *ExampleJourney → Walkthrough → Primary → Frames*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.walkthrough.primary.frames[].question
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	question: prismic.KeyTextField;
	
	/**
	 * Sample feedback field in *ExampleJourney → Walkthrough → Primary → Frames*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.walkthrough.primary.frames[].feedback
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	feedback: prismic.KeyTextField;
	
	/**
	 * What the buyer decides field in *ExampleJourney → Walkthrough → Primary → Frames*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.walkthrough.primary.frames[].decision
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	decision: prismic.KeyTextField;
}

/**
 * Item in *ExampleJourney → Walkthrough → Primary → Links (each is hidden until its page is published)*
 */
export interface ExampleJourneySliceWalkthroughPrimaryLinksItem {
	/**
	 * Page field in *ExampleJourney → Walkthrough → Primary → Links (each is hidden until its page is published)*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.walkthrough.primary.links[].link
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	link: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
}

/**
 * Item in *ExampleJourney → Campaign → Primary → Links (each is hidden until its page is published)*
 */
export interface ExampleJourneySliceCampaignPrimaryLinksItem {
	/**
	 * Page field in *ExampleJourney → Campaign → Primary → Links (each is hidden until its page is published)*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.campaign.primary.links[].link
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	link: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
}

/**
 * Item in *ExampleJourney → Campaign → Primary → Steps*
 */
export interface ExampleJourneySliceCampaignPrimaryStepsItem {
	/**
	 * Step field in *ExampleJourney → Campaign → Primary → Steps*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.campaign.primary.steps[].title
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	title: prismic.KeyTextField;
	
	/**
	 * What happens field in *ExampleJourney → Campaign → Primary → Steps*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.campaign.primary.steps[].text
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	text: prismic.KeyTextField;
}

/**
 * Primary content in *ExampleJourney → Default → Primary*
 */
export interface ExampleJourneySliceDefaultPrimary {
	/**
	 * Heading field in *ExampleJourney → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.default.primary.heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	heading: prismic.KeyTextField;
	
	/**
	 * Who the example follows field in *ExampleJourney → Default → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.default.primary.text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text: prismic.RichTextField;
	
	/**
	 * Frames field in *ExampleJourney → Default → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.default.primary.frames[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	frames: prismic.GroupField<Simplify<ExampleJourneySliceDefaultPrimaryFramesItem>>;
}

/**
 * Default variation for ExampleJourney Slice
 *
 * - **API ID**: `default`
 * - **Description**: An illustrative student journey, one frame per stage
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type ExampleJourneySliceDefault = prismic.SharedSliceVariation<"default", Simplify<ExampleJourneySliceDefaultPrimary>, never>;

/**
 * Primary content in *ExampleJourney → Walkthrough → Primary*
 */
export interface ExampleJourneySliceWalkthroughPrimary {
	/**
	 * Who the example follows field in *ExampleJourney → Walkthrough → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.walkthrough.primary.text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text: prismic.RichTextField;
	
	/**
	 * Frames field in *ExampleJourney → Walkthrough → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.walkthrough.primary.frames[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	frames: prismic.GroupField<Simplify<ExampleJourneySliceWalkthroughPrimaryFramesItem>>;
	
	/**
	 * Links (each is hidden until its page is published) field in *ExampleJourney → Walkthrough → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.walkthrough.primary.links[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	links: prismic.GroupField<Simplify<ExampleJourneySliceWalkthroughPrimaryLinksItem>>;
}

/**
 * Walkthrough variation for ExampleJourney Slice
 *
 * - **API ID**: `walkthrough`
 * - **Description**: Each student screen beside the decision the buyer makes
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type ExampleJourneySliceWalkthrough = prismic.SharedSliceVariation<"walkthrough", Simplify<ExampleJourneySliceWalkthroughPrimary>, never>;

/**
 * Primary content in *ExampleJourney → Campaign → Primary*
 */
export interface ExampleJourneySliceCampaignPrimary {
	/**
	 * Heading field in *ExampleJourney → Campaign → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.campaign.primary.heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	heading: prismic.KeyTextField;
	
	/**
	 * What a campaign does, and who the example is for field in *ExampleJourney → Campaign → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.campaign.primary.text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text: prismic.RichTextField;
	
	/**
	 * Links (each is hidden until its page is published) field in *ExampleJourney → Campaign → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.campaign.primary.links[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	links: prismic.GroupField<Simplify<ExampleJourneySliceCampaignPrimaryLinksItem>>;
	
	/**
	 * Example title field in *ExampleJourney → Campaign → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.campaign.primary.title
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	title: prismic.KeyTextField;
	
	/**
	 * Steps field in *ExampleJourney → Campaign → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.campaign.primary.steps[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	steps: prismic.GroupField<Simplify<ExampleJourneySliceCampaignPrimaryStepsItem>>;
	
	/**
	 * What the buyer sees field in *ExampleJourney → Campaign → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_journey.campaign.primary.result
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	result: prismic.KeyTextField;
}

/**
 * Campaign variation for ExampleJourney Slice
 *
 * - **API ID**: `campaign`
 * - **Description**: What a campaign does, beside an example in a few steps
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type ExampleJourneySliceCampaign = prismic.SharedSliceVariation<"campaign", Simplify<ExampleJourneySliceCampaignPrimary>, never>;

/**
 * Slice variation for *ExampleJourney*
 */
type ExampleJourneySliceVariation = ExampleJourneySliceDefault | ExampleJourneySliceWalkthrough | ExampleJourneySliceCampaign

/**
 * ExampleJourney Shared Slice
 *
 * - **API ID**: `example_journey`
 * - **Description**: *None*
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type ExampleJourneySlice = prismic.SharedSlice<"example_journey", ExampleJourneySliceVariation>;

/**
 * Primary content in *ExampleLibrary → Default → Primary*
 */
export interface ExampleLibrarySliceDefaultPrimary {
	/**
	 * Heading (optional) field in *ExampleLibrary → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: example_library.default.primary.heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	heading: prismic.KeyTextField;
}

/**
 * Default variation for ExampleLibrary Slice
 *
 * - **API ID**: `default`
 * - **Description**: Every published product's example, filtered by market. The examples come from the products.
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type ExampleLibrarySliceDefault = prismic.SharedSliceVariation<"default", Simplify<ExampleLibrarySliceDefaultPrimary>, never>;

/**
 * Slice variation for *ExampleLibrary*
 */
type ExampleLibrarySliceVariation = ExampleLibrarySliceDefault

/**
 * ExampleLibrary Shared Slice
 *
 * - **API ID**: `example_library`
 * - **Description**: *None*
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type ExampleLibrarySlice = prismic.SharedSlice<"example_library", ExampleLibrarySliceVariation>;

/**
 * Item in *Hero → Default → Primary → Choices (each is hidden until its page is published)*
 */
export interface HeroSliceDefaultPrimaryChoicesItem {
	/**
	 * Page field in *Hero → Default → Primary → Choices (each is hidden until its page is published)*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: hero.default.primary.choices[].link
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	link: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
	
	/**
	 * Text field in *Hero → Default → Primary → Choices (each is hidden until its page is published)*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: hero.default.primary.choices[].text
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	text: prismic.KeyTextField;
}

/**
 * Primary content in *Hero → Default → Primary*
 */
export interface HeroSliceDefaultPrimary {
	/**
	 * Eyebrow field in *Hero → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: hero.default.primary.eyebrow
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	eyebrow: prismic.KeyTextField;
	
	/**
	 * Heading field in *Hero → Default → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: hero.default.primary.heading
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	heading: prismic.RichTextField;
	
	/**
	 * Text field in *Hero → Default → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: hero.default.primary.text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text: prismic.RichTextField;
	
	/**
	 * Primary Action field in *Hero → Default → Primary*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: hero.default.primary.primary_action
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	primary_action: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
	
	/**
	 * Secondary Action field in *Hero → Default → Primary*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: hero.default.primary.secondary_action
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	secondary_action: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
	
	/**
	 * Photo beside the headline (shown in black and white) field in *Hero → Default → Primary*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: hero.default.primary.image
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	image: prismic.ImageField<never>;
	
	/**
	 * Describe the photo needed (shown until one is added) field in *Hero → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: hero.default.primary.image_brief
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	image_brief: prismic.KeyTextField;
	
	/**
	 * Silent looping clip, MP4 under 5 MB (optional; phones show the photo) field in *Hero → Default → Primary*
	 *
	 * - **Field Type**: Link to Media
	 * - **Placeholder**: *None*
	 * - **API ID Path**: hero.default.primary.video
	 * - **Documentation**: https://prismic.io/docs/fields/link-to-media
	 */
	video: prismic.LinkToMediaField<prismic.FieldState, never>;
	
	/**
	 * Heading above the choices field in *Hero → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: hero.default.primary.choices_heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	choices_heading: prismic.KeyTextField;
	
	/**
	 * Text beside that heading field in *Hero → Default → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: hero.default.primary.choices_text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	choices_text: prismic.RichTextField;
	
	/**
	 * Choices (each is hidden until its page is published) field in *Hero → Default → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: hero.default.primary.choices[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	choices: prismic.GroupField<Simplify<HeroSliceDefaultPrimaryChoicesItem>>;
}

/**
 * Default variation for Hero Slice
 *
 * - **API ID**: `default`
 * - **Description**: The home page opening: the promise, the buyer choices and a portrait
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type HeroSliceDefault = prismic.SharedSliceVariation<"default", Simplify<HeroSliceDefaultPrimary>, never>;

/**
 * Primary content in *Hero → Page → Primary*
 */
export interface HeroSlicePagePrimary {
	/**
	 * Heading field in *Hero → Page → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: hero.page.primary.heading
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	heading: prismic.RichTextField;
	
	/**
	 * Text field in *Hero → Page → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: hero.page.primary.text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text: prismic.RichTextField;
}

/**
 * Page variation for Hero Slice
 *
 * - **API ID**: `page`
 * - **Description**: The opening of any page but the home page
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type HeroSlicePage = prismic.SharedSliceVariation<"page", Simplify<HeroSlicePagePrimary>, never>;

/**
 * Slice variation for *Hero*
 */
type HeroSliceVariation = HeroSliceDefault | HeroSlicePage

/**
 * Hero Shared Slice
 *
 * - **API ID**: `hero`
 * - **Description**: *None*
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type HeroSlice = prismic.SharedSlice<"hero", HeroSliceVariation>;

/**
 * Item in *Mission → Default → Primary → Links (each is hidden until its page is published)*
 */
export interface MissionSliceDefaultPrimaryLinksItem {
	/**
	 * Page field in *Mission → Default → Primary → Links (each is hidden until its page is published)*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: mission.default.primary.links[].link
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	link: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
}

/**
 * Item in *Mission → Statement → Primary → Links (each is hidden until its page is published)*
 */
export interface MissionSliceStatementPrimaryLinksItem {
	/**
	 * Page field in *Mission → Statement → Primary → Links (each is hidden until its page is published)*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: mission.statement.primary.links[].link
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	link: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
}

/**
 * Primary content in *Mission → Default → Primary*
 */
export interface MissionSliceDefaultPrimary {
	/**
	 * Heading field in *Mission → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: mission.default.primary.heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	heading: prismic.KeyTextField;
	
	/**
	 * Text field in *Mission → Default → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: mission.default.primary.text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text: prismic.RichTextField;
	
	/**
	 * Sentence with a dated figure (hidden until an expiry date is set) field in *Mission → Default → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: mission.default.primary.figure_text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	figure_text: prismic.RichTextField;
	
	/**
	 * Expires: the last day the figure may show. Set it once it has been checked field in *Mission → Default → Primary*
	 *
	 * - **Field Type**: Date
	 * - **Placeholder**: *None*
	 * - **API ID Path**: mission.default.primary.figure_expires
	 * - **Documentation**: https://prismic.io/docs/fields/date
	 */
	figure_expires: prismic.DateField;
	
	/**
	 * Source of the figure field in *Mission → Default → Primary*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: mission.default.primary.figure_source
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	figure_source: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
	
	/**
	 * Links (each is hidden until its page is published) field in *Mission → Default → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: mission.default.primary.links[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	links: prismic.GroupField<Simplify<MissionSliceDefaultPrimaryLinksItem>>;
}

/**
 * Default variation for Mission Slice
 *
 * - **API ID**: `default`
 * - **Description**: A question from the mission, with a dated figure
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type MissionSliceDefault = prismic.SharedSliceVariation<"default", Simplify<MissionSliceDefaultPrimary>, never>;

/**
 * Primary content in *Mission → Statement → Primary*
 */
export interface MissionSliceStatementPrimary {
	/**
	 * Statement field in *Mission → Statement → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: mission.statement.primary.statement
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	statement: prismic.KeyTextField;
	
	/**
	 * Text field in *Mission → Statement → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: mission.statement.primary.text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text: prismic.RichTextField;
	
	/**
	 * Links (each is hidden until its page is published) field in *Mission → Statement → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: mission.statement.primary.links[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	links: prismic.GroupField<Simplify<MissionSliceStatementPrimaryLinksItem>>;
}

/**
 * Statement variation for Mission Slice
 *
 * - **API ID**: `statement`
 * - **Description**: The ambition in large type, with the commitment under it
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type MissionSliceStatement = prismic.SharedSliceVariation<"statement", Simplify<MissionSliceStatementPrimary>, never>;

/**
 * Slice variation for *Mission*
 */
type MissionSliceVariation = MissionSliceDefault | MissionSliceStatement

/**
 * Mission Shared Slice
 *
 * - **API ID**: `mission`
 * - **Description**: *None*
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type MissionSlice = prismic.SharedSlice<"mission", MissionSliceVariation>;

/**
 * Primary content in *PartnerApplication → Default → Primary*
 */
export interface PartnerApplicationSliceDefaultPrimary {
	/**
	 * Heading field in *PartnerApplication → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: partner_application.default.primary.heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	heading: prismic.KeyTextField;
}

/**
 * Default variation for PartnerApplication Slice
 *
 * - **API ID**: `default`
 * - **Description**: The strategic partner application form
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type PartnerApplicationSliceDefault = prismic.SharedSliceVariation<"default", Simplify<PartnerApplicationSliceDefaultPrimary>, never>;

/**
 * Slice variation for *PartnerApplication*
 */
type PartnerApplicationSliceVariation = PartnerApplicationSliceDefault

/**
 * PartnerApplication Shared Slice
 *
 * - **API ID**: `partner_application`
 * - **Description**: The strategic partner application form
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type PartnerApplicationSlice = prismic.SharedSlice<"partner_application", PartnerApplicationSliceVariation>;

/**
 * Item in *Points → Default → Primary → Points*
 */
export interface PointsSliceDefaultPrimaryPointsItem {
	/**
	 * Heading field in *Points → Default → Primary → Points*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.default.primary.points[].heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	heading: prismic.KeyTextField;
	
	/**
	 * Text field in *Points → Default → Primary → Points*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.default.primary.points[].text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text: prismic.RichTextField;
	
	/**
	 * Link (hidden until its page is published) field in *Points → Default → Primary → Points*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.default.primary.points[].link
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	link: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
}

/**
 * Item in *Points → Timeline → Primary → Events, oldest first*
 */
export interface PointsSliceTimelinePrimaryEventsItem {
	/**
	 * Date field in *Points → Timeline → Primary → Events, oldest first*
	 *
	 * - **Field Type**: Date
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.timeline.primary.events[].date
	 * - **Documentation**: https://prismic.io/docs/fields/date
	 */
	date: prismic.DateField;
	
	/**
	 * Whose step it was field in *Points → Timeline → Primary → Events, oldest first*
	 *
	 * - **Field Type**: Select
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.timeline.primary.events[].by
	 * - **Documentation**: https://prismic.io/docs/fields/select
	 */
	by: prismic.SelectField<"The review" | "The government">;
	
	/**
	 * What happened field in *Points → Timeline → Primary → Events, oldest first*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.timeline.primary.events[].text
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	text: prismic.KeyTextField;
	
	/**
	 * Source field in *Points → Timeline → Primary → Events, oldest first*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.timeline.primary.events[].source
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	source: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
}

/**
 * Primary content in *Points → Default → Primary*
 */
export interface PointsSliceDefaultPrimary {
	/**
	 * Heading: say whose points these are field in *Points → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.default.primary.heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	heading: prismic.KeyTextField;
	
	/**
	 * Text field in *Points → Default → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.default.primary.text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text: prismic.RichTextField;
	
	/**
	 * Points field in *Points → Default → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.default.primary.points[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	points: prismic.GroupField<Simplify<PointsSliceDefaultPrimaryPointsItem>>;
	
	/**
	 * Source field in *Points → Default → Primary*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.default.primary.source
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	source: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
	
	/**
	 * Date last checked against the source field in *Points → Default → Primary*
	 *
	 * - **Field Type**: Date
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.default.primary.checked
	 * - **Documentation**: https://prismic.io/docs/fields/date
	 */
	checked: prismic.DateField;
}

/**
 * Default variation for Points Slice
 *
 * - **API ID**: `default`
 * - **Description**: A heading over two to four short points
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type PointsSliceDefault = prismic.SharedSliceVariation<"default", Simplify<PointsSliceDefaultPrimary>, never>;

/**
 * Primary content in *Points → Timeline → Primary*
 */
export interface PointsSliceTimelinePrimary {
	/**
	 * Heading field in *Points → Timeline → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.timeline.primary.heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	heading: prismic.KeyTextField;
	
	/**
	 * Text field in *Points → Timeline → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.timeline.primary.text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text: prismic.RichTextField;
	
	/**
	 * Events, oldest first field in *Points → Timeline → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.timeline.primary.events[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	events: prismic.GroupField<Simplify<PointsSliceTimelinePrimaryEventsItem>>;
	
	/**
	 * Date last checked against the sources field in *Points → Timeline → Primary*
	 *
	 * - **Field Type**: Date
	 * - **Placeholder**: *None*
	 * - **API ID Path**: points.timeline.primary.checked
	 * - **Documentation**: https://prismic.io/docs/fields/date
	 */
	checked: prismic.DateField;
}

/**
 * Timeline variation for Points Slice
 *
 * - **API ID**: `timeline`
 * - **Description**: Dated events, each with its source
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type PointsSliceTimeline = prismic.SharedSliceVariation<"timeline", Simplify<PointsSliceTimelinePrimary>, never>;

/**
 * Slice variation for *Points*
 */
type PointsSliceVariation = PointsSliceDefault | PointsSliceTimeline

/**
 * Points Shared Slice
 *
 * - **API ID**: `points`
 * - **Description**: *None*
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type PointsSlice = prismic.SharedSlice<"points", PointsSliceVariation>;

/**
 * Primary content in *ProductCatalogue → Default → Primary*
 */
export interface ProductCatalogueSliceDefaultPrimary {
	/**
	 * Heading (optional) field in *ProductCatalogue → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: product_catalogue.default.primary.heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	heading: prismic.KeyTextField;
}

/**
 * Default variation for ProductCatalogue Slice
 *
 * - **API ID**: `default`
 * - **Description**: Every published product, grouped by market.
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type ProductCatalogueSliceDefault = prismic.SharedSliceVariation<"default", Simplify<ProductCatalogueSliceDefaultPrimary>, never>;

/**
 * Slice variation for *ProductCatalogue*
 */
type ProductCatalogueSliceVariation = ProductCatalogueSliceDefault

/**
 * ProductCatalogue Shared Slice
 *
 * - **API ID**: `product_catalogue`
 * - **Description**: *None*
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type ProductCatalogueSlice = prismic.SharedSlice<"product_catalogue", ProductCatalogueSliceVariation>;

/**
 * Item in *SampleReport → Default → Primary → Columns*
 */
export interface SampleReportSliceDefaultPrimaryColumnsItem {
	/**
	 * Name field in *SampleReport → Default → Primary → Columns*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: sample_report.default.primary.columns[].name
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	name: prismic.KeyTextField;
}

/**
 * Primary content in *SampleReport → Default → Primary*
 */
export interface SampleReportSliceDefaultPrimary {
	/**
	 * Heading field in *SampleReport → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: sample_report.default.primary.heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	heading: prismic.KeyTextField;
	
	/**
	 * Text field in *SampleReport → Default → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: sample_report.default.primary.text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text: prismic.RichTextField;
	
	/**
	 * Columns field in *SampleReport → Default → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: sample_report.default.primary.columns[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	columns: prismic.GroupField<Simplify<SampleReportSliceDefaultPrimaryColumnsItem>>;
}

/**
 * Default variation for SampleReport Slice
 *
 * - **API ID**: `default`
 * - **Description**: A blank report, showing its columns
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type SampleReportSliceDefault = prismic.SharedSliceVariation<"default", Simplify<SampleReportSliceDefaultPrimary>, never>;

/**
 * Slice variation for *SampleReport*
 */
type SampleReportSliceVariation = SampleReportSliceDefault

/**
 * SampleReport Shared Slice
 *
 * - **API ID**: `sample_report`
 * - **Description**: *None*
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type SampleReportSlice = prismic.SharedSlice<"sample_report", SampleReportSliceVariation>;

/**
 * Item in *StudentQuestion → Default → Primary → Answer*
 */
export interface StudentQuestionSliceDefaultPrimaryAnswerItem {
	/**
	 * Label field in *StudentQuestion → Default → Primary → Answer*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: student_question.default.primary.answer[].label
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	label: prismic.KeyTextField;
	
	/**
	 * Text field in *StudentQuestion → Default → Primary → Answer*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: student_question.default.primary.answer[].text
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	text: prismic.KeyTextField;
}

/**
 * Item in *StudentQuestion → Default → Primary → Links (each is hidden until its page is published)*
 */
export interface StudentQuestionSliceDefaultPrimaryLinksItem {
	/**
	 * Page field in *StudentQuestion → Default → Primary → Links (each is hidden until its page is published)*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: student_question.default.primary.links[].link
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	link: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
}

/**
 * Primary content in *StudentQuestion → Default → Primary*
 */
export interface StudentQuestionSliceDefaultPrimary {
	/**
	 * Text with a dated figure (hidden until an expiry date is set) field in *StudentQuestion → Default → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: student_question.default.primary.figure_text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	figure_text: prismic.RichTextField;
	
	/**
	 * Expires: the last day the figure may show. Set it once it has been checked field in *StudentQuestion → Default → Primary*
	 *
	 * - **Field Type**: Date
	 * - **Placeholder**: *None*
	 * - **API ID Path**: student_question.default.primary.figure_expires
	 * - **Documentation**: https://prismic.io/docs/fields/date
	 */
	figure_expires: prismic.DateField;
	
	/**
	 * Source of the figure field in *StudentQuestion → Default → Primary*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: student_question.default.primary.figure_source
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	figure_source: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
	
	/**
	 * Text to show without the figure field in *StudentQuestion → Default → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: student_question.default.primary.fallback
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	fallback: prismic.RichTextField;
	
	/**
	 * The student's question field in *StudentQuestion → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: student_question.default.primary.question
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	question: prismic.KeyTextField;
	
	/**
	 * Label of the button that opens the answer field in *StudentQuestion → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: student_question.default.primary.prompt
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	prompt: prismic.KeyTextField;
	
	/**
	 * Heading of the answer field in *StudentQuestion → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: student_question.default.primary.answer_heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	answer_heading: prismic.KeyTextField;
	
	/**
	 * Answer field in *StudentQuestion → Default → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: student_question.default.primary.answer[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	answer: prismic.GroupField<Simplify<StudentQuestionSliceDefaultPrimaryAnswerItem>>;
	
	/**
	 * What this lets the student do field in *StudentQuestion → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: student_question.default.primary.answer_note
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	answer_note: prismic.KeyTextField;
	
	/**
	 * Links (each is hidden until its page is published) field in *StudentQuestion → Default → Primary*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: student_question.default.primary.links[]
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	links: prismic.GroupField<Simplify<StudentQuestionSliceDefaultPrimaryLinksItem>>;
}

/**
 * Default variation for StudentQuestion Slice
 *
 * - **API ID**: `default`
 * - **Description**: A dated figure beside a student's question, which opens to show what helps
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type StudentQuestionSliceDefault = prismic.SharedSliceVariation<"default", Simplify<StudentQuestionSliceDefaultPrimary>, never>;

/**
 * Slice variation for *StudentQuestion*
 */
type StudentQuestionSliceVariation = StudentQuestionSliceDefault

/**
 * StudentQuestion Shared Slice
 *
 * - **API ID**: `student_question`
 * - **Description**: *None*
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type StudentQuestionSlice = prismic.SharedSlice<"student_question", StudentQuestionSliceVariation>;

/**
 * Primary content in *StudentStories → Default → Primary*
 */
export interface StudentStoriesSliceDefaultPrimary {
	/**
	 * Heading (optional) field in *StudentStories → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: student_stories.default.primary.heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	heading: prismic.KeyTextField;
}

/**
 * Default variation for StudentStories Slice
 *
 * - **API ID**: `default`
 * - **Description**: The four clickable stories. Their steps are in the Student story documents.
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type StudentStoriesSliceDefault = prismic.SharedSliceVariation<"default", Simplify<StudentStoriesSliceDefaultPrimary>, never>;

/**
 * Slice variation for *StudentStories*
 */
type StudentStoriesSliceVariation = StudentStoriesSliceDefault

/**
 * StudentStories Shared Slice
 *
 * - **API ID**: `student_stories`
 * - **Description**: *None*
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type StudentStoriesSlice = prismic.SharedSlice<"student_stories", StudentStoriesSliceVariation>;

/**
 * Primary content in *Subscribe → Default → Primary*
 */
export interface SubscribeSliceDefaultPrimary {
	/**
	 * Heading field in *Subscribe → Default → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: subscribe.default.primary.heading
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	heading: prismic.KeyTextField;
}

/**
 * Default variation for Subscribe Slice
 *
 * - **API ID**: `default`
 * - **Description**: The Observatory sign-up form
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type SubscribeSliceDefault = prismic.SharedSliceVariation<"default", Simplify<SubscribeSliceDefaultPrimary>, never>;

/**
 * Slice variation for *Subscribe*
 */
type SubscribeSliceVariation = SubscribeSliceDefault

/**
 * Subscribe Shared Slice
 *
 * - **API ID**: `subscribe`
 * - **Description**: *None*
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type SubscribeSlice = prismic.SharedSlice<"subscribe", SubscribeSliceVariation>;

/**
 * Primary content in *Text → Default → Primary*
 */
export interface TextSliceDefaultPrimary {
	/**
	 * Text field in *Text → Default → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: text.default.primary.text
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text: prismic.RichTextField;
}

/**
 * Default variation for Text Slice
 *
 * - **API ID**: `default`
 * - **Description**: Default
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type TextSliceDefault = prismic.SharedSliceVariation<"default", Simplify<TextSliceDefaultPrimary>, never>;

/**
 * Slice variation for *Text*
 */
type TextSliceVariation = TextSliceDefault

/**
 * Text Shared Slice
 *
 * - **API ID**: `text`
 * - **Description**: *None*
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type TextSlice = prismic.SharedSlice<"text", TextSliceVariation>;

declare module "@prismicio/client" {
	interface CreateClient {
		(repositoryNameOrEndpoint: string, options?: prismic.ClientConfig): prismic.Client<AllDocumentTypes>;
	}
	
	interface CreateWriteClient {
		(repositoryNameOrEndpoint: string, options: prismic.WriteClientConfig): prismic.WriteClient<AllDocumentTypes>;
	}
	
	interface CreateMigration {
		(): prismic.Migration<AllDocumentTypes>;
	}
	
	namespace Content {
		export type {
			MarketDocument,
			MarketDocumentData,
			MarketDocumentDataProductsItem,
			PackageDocument,
			PackageDocumentData,
			PackageDocumentDataMarketsItem,
			PackageDocumentDataOptionsItem,
			PageDocument,
			PageDocumentData,
			PageDocumentDataSlicesSlice,
			ProductDocument,
			ProductDocumentData,
			ProductDocumentDataCampaignStepsItem,
			ProductDocumentDataExampleItemsItem,
			SettingsDocument,
			SettingsDocumentData,
			SettingsDocumentDataMenusLinksItem,
			SettingsDocumentDataMenusItem,
			SettingsDocumentDataFooterLinksItem,
			StoryDocument,
			StoryDocumentData,
			StoryDocumentDataStepsFactsItem,
			StoryDocumentDataStepsOptionsItem,
			StoryDocumentDataStepsProductsItem,
			StoryDocumentDataStepsItem,
			AllDocumentTypes,
			BuyingOptionsSlice,
			BuyingOptionsSliceDefaultPrimaryOptionsItem,
			BuyingOptionsSliceDefaultPrimary,
			BuyingOptionsSliceVariation,
			BuyingOptionsSliceDefault,
			CampaignPlannerSlice,
			CampaignPlannerSliceDefaultPrimaryGroupsComponentsItem,
			CampaignPlannerSliceDefaultPrimaryGroupsItem,
			CampaignPlannerSliceDefaultPrimaryChecksItem,
			CampaignPlannerSliceDefaultPrimary,
			CampaignPlannerSliceVariation,
			CampaignPlannerSliceDefault,
			EnquiryPanelSlice,
			EnquiryPanelSliceDefaultPrimary,
			EnquiryPanelSliceVariation,
			EnquiryPanelSliceDefault,
			ExampleJourneySlice,
			ExampleJourneySliceDefaultPrimaryFramesItem,
			ExampleJourneySliceDefaultPrimary,
			ExampleJourneySliceWalkthroughPrimaryFramesItem,
			ExampleJourneySliceWalkthroughPrimaryLinksItem,
			ExampleJourneySliceWalkthroughPrimary,
			ExampleJourneySliceCampaignPrimaryLinksItem,
			ExampleJourneySliceCampaignPrimaryStepsItem,
			ExampleJourneySliceCampaignPrimary,
			ExampleJourneySliceVariation,
			ExampleJourneySliceDefault,
			ExampleJourneySliceWalkthrough,
			ExampleJourneySliceCampaign,
			ExampleLibrarySlice,
			ExampleLibrarySliceDefaultPrimary,
			ExampleLibrarySliceVariation,
			ExampleLibrarySliceDefault,
			HeroSlice,
			HeroSliceDefaultPrimaryChoicesItem,
			HeroSliceDefaultPrimary,
			HeroSlicePagePrimary,
			HeroSliceVariation,
			HeroSliceDefault,
			HeroSlicePage,
			MissionSlice,
			MissionSliceDefaultPrimaryLinksItem,
			MissionSliceDefaultPrimary,
			MissionSliceStatementPrimaryLinksItem,
			MissionSliceStatementPrimary,
			MissionSliceVariation,
			MissionSliceDefault,
			MissionSliceStatement,
			PartnerApplicationSlice,
			PartnerApplicationSliceDefaultPrimary,
			PartnerApplicationSliceVariation,
			PartnerApplicationSliceDefault,
			PointsSlice,
			PointsSliceDefaultPrimaryPointsItem,
			PointsSliceDefaultPrimary,
			PointsSliceTimelinePrimaryEventsItem,
			PointsSliceTimelinePrimary,
			PointsSliceVariation,
			PointsSliceDefault,
			PointsSliceTimeline,
			ProductCatalogueSlice,
			ProductCatalogueSliceDefaultPrimary,
			ProductCatalogueSliceVariation,
			ProductCatalogueSliceDefault,
			SampleReportSlice,
			SampleReportSliceDefaultPrimaryColumnsItem,
			SampleReportSliceDefaultPrimary,
			SampleReportSliceVariation,
			SampleReportSliceDefault,
			StudentQuestionSlice,
			StudentQuestionSliceDefaultPrimaryAnswerItem,
			StudentQuestionSliceDefaultPrimaryLinksItem,
			StudentQuestionSliceDefaultPrimary,
			StudentQuestionSliceVariation,
			StudentQuestionSliceDefault,
			StudentStoriesSlice,
			StudentStoriesSliceDefaultPrimary,
			StudentStoriesSliceVariation,
			StudentStoriesSliceDefault,
			SubscribeSlice,
			SubscribeSliceDefaultPrimary,
			SubscribeSliceVariation,
			SubscribeSliceDefault,
			TextSlice,
			TextSliceDefaultPrimary,
			TextSliceVariation,
			TextSliceDefault
		}
	}
}
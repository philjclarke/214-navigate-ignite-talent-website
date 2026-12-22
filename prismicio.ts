import {
	createClient as baseCreateClient,
	type ClientConfig,
} from "@prismicio/client";
import prismicConfig from "./prismic.config.json";

/**
 * The project's Prismic repository name.
 */
export const repositoryName =
	process.env.NEXT_PUBLIC_PRISMIC_ENVIRONMENT || prismicConfig.repositoryName;

/**
 * Creates a Prismic client for the project's repository. The client is used to
 * query content from the Prismic API.
 *
 * @param config - Configuration for the Prismic client.
 */
export const createClient = (config: ClientConfig = {}) => {
	return baseCreateClient(repositoryName, {
		routes: prismicConfig.routes,
		// Next saves fetches for 15 minutes, across builds too, including the one
		// that says which version is published. A build soon after publishing would
		// then use old content. Lookups are cached by "use cache" instead.
		fetchOptions: { cache: "no-store" },
		...config,
	});
};
/**
 * Cache tag on every cached Prismic lookup, including lookups that found
 * nothing. The publish webhook expires it, so a page that was requested before
 * it was published doesn't keep returning a cached 404.
 */
export const PRISMIC_CACHE_TAG = "prismic";

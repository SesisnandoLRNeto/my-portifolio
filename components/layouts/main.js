import { Box, Container } from "@chakra-ui/react"
import Navbar from "../navbar"
import Head from "next/head"
import NightCoder from "../night-coder"
import NoSsr from "../no-ssr"
import { useT } from "../../libs/i18n"

const Main = ({ children, router }) => {
  const { t } = useT()
  return (
    <Box as="main" pb={8}>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{t("meta.siteTitle")}</title>
      </Head>

      <Navbar path={router.asPath} />

      <Container maxW="container.md" pt={14}>
        <NoSsr>
          <NightCoder />
        </NoSsr>
        {children}
      </Container>
    </Box>
  )
}

export default Main

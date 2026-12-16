import { Container, Heading, Text } from "@chakra-ui/react"
import dynamic from "next/dynamic"
import Layout from "../components/layouts/article"
import { useT } from "../libs/i18n"

const DungeonGame = dynamic(() => import("../components/dungeon-game"), { ssr: false })

const Play = () => {
  const { t } = useT()
  return (
    <Layout title={t("play.title")}>
      <Container>
        <Heading as="h3" fontSize={20} mb={2}>
          {t("play.title")}
        </Heading>
        <Text mb={4} opacity={0.8}>
          {t("play.subtitle")}
        </Text>
        <DungeonGame />
      </Container>
    </Layout>
  )
}

export default Play

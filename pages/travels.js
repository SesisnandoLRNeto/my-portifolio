import Image from "next/image"
import { Box, Container, Heading, SimpleGrid, Text } from "@chakra-ui/react"
import Layout from "../components/layouts/article"
import Section from "../components/section"
import { useT } from "../libs/i18n"
import hero from "../public/images/travels/lisboa-hero.jpg"
import lisboa from "../public/images/travels/lisboa.jpg"
import londres from "../public/images/travels/londres.jpg"
import roma from "../public/images/travels/roma.jpg"
import porto from "../public/images/travels/porto.jpg"
import barcelona from "../public/images/travels/barcelona.jpg"
import paris from "../public/images/travels/paris.jpg"
import vaticano from "../public/images/travels/vaticano.jpg"
import edimburgo from "../public/images/travels/edimburgo.jpg"
import madrid from "../public/images/travels/madrid.jpg"
import family from "../public/images/travels/family.jpg"

const places = [
  { id: "lisboa", img: lisboa, pos: "center 60%" },
  { id: "barcelona", img: barcelona, pos: "center" },
  { id: "paris", img: paris, pos: "center" },
  { id: "roma", img: roma, pos: "center" },
  { id: "vaticano", img: vaticano, pos: "center" },
  { id: "londres", img: londres, pos: "center 40%" },
  { id: "porto", img: porto, pos: "center" },
  { id: "edimburgo", img: edimburgo, pos: "center 30%" },
  { id: "madrid", img: madrid, pos: "center 40%" }
]

const Travels = () => {
  const { t } = useT()
  return (
    <Layout title={t("travels.title")}>
      <Container>
        <Heading as="h3" fontSize={20} mb={4}>
          {t("travels.title")}
        </Heading>
        <Text mb={6}>{t("travels.intro")}</Text>

        <Section delay={0.1}>
          <Box as="figure" mb={8}>
            <Image
              src={hero}
              alt={t("travels.heroAlt")}
              placeholder="blur"
              style={{
                width: "100%",
                aspectRatio: "4 / 3",
                objectFit: "cover",
                objectPosition: "center 30%",
                borderRadius: 12
              }}
            />
            <Text as="figcaption" fontSize={14} mt={2} opacity={0.7} textAlign="center">
              {t("travels.heroCaption")}
            </Text>
          </Box>
        </Section>

        <SimpleGrid columns={[1, 2]} gap={6}>
          {places.map((p, i) => (
            <Section key={p.id} delay={0.2 + i * 0.05}>
              <Image
                src={p.img}
                alt={t(`travels.${p.id}.city`)}
                placeholder="blur"
                style={{
                  width: "100%",
                  aspectRatio: "3 / 4",
                  objectFit: "cover",
                  objectPosition: p.pos,
                  borderRadius: 12
                }}
              />
              <Text mt={2} fontSize={20}>
                {t(`travels.${p.id}.city`)}
              </Text>
              <Text fontSize={14}>{t(`travels.${p.id}.text`)}</Text>
            </Section>
          ))}
        </SimpleGrid>

        <Section delay={0.3}>
          <Heading as="h3" fontSize={20} mt={10} mb={4}>
            {t("travels.nowTitle")}
          </Heading>
          <Image
            src={family}
            alt={t("travels.nowAlt")}
            placeholder="blur"
            style={{ width: "100%", height: "auto", borderRadius: 12 }}
          />
          <Text mt={3}>{t("travels.now")}</Text>
        </Section>
      </Container>
    </Layout>
  )
}

export default Travels

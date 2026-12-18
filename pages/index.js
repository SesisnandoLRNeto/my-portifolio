import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon
} from "@chakra-ui/icons"
import {
  Badge,
  Box,
  Button,
  Container,
  Flex,
  Heading,
  Icon,
  IconButton,
  Image,
  Link,
  List,
  ListItem,
  Text,
  useColorModeValue
} from "@chakra-ui/react"
import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import NextLink from "next/link"
import { IoLogoGithub, IoLogoLinkedin } from "react-icons/io"
import Layout from "../components/layouts/article"
import Paragraph from "../components/paragraph"
import Section from "../components/section"
import { cvHref, useT } from "../libs/i18n"

const MotionBox = motion(Box)

const entries = [
  { key: "lab", start: "2017", type: "work" },
  { key: "ufam", start: "2018", type: "edu" },
  { key: "gesin", job: "gesin", start: "2019", end: "2020", type: "work" },
  { key: "apoema", job: "apoema", start: "2020", type: "work" },
  {
    key: "creathus",
    job: "creathus",
    start: "2020",
    end: "2021",
    type: "work"
  },
  { key: "igti", start: "2021", end: "2022", type: "edu" },
  {
    key: "eldoradoMid",
    job: "eldorado",
    start: "2021",
    end: "2023",
    type: "work"
  },
  { key: "cesar", start: "2022", end: "2026", type: "edu" },
  {
    key: "eldoradoSenior",
    job: "eldorado",
    start: "2023",
    end: "2025",
    type: "work"
  },
  { key: "ingresse", job: "ingresse", start: "2024", type: "work" },
  {
    key: "protexxa",
    job: "protexxa",
    start: "2024",
    end: "2026",
    type: "work"
  },
  { key: "tjam", job: "tjam", start: "2025", end: "2026", type: "work" },
  { key: "unipds", start: "2026", end: "present", type: "edu", current: true },
  {
    key: "appen",
    job: "appen",
    start: "2026",
    end: "present",
    type: "work",
    current: true
  }
]

const typeConfig = {
  work: { badge: "blue", color: "blue.400", glow: "rgba(66, 153, 225, 0.3)" },
  edu: {
    badge: "orange",
    color: "orange.400",
    glow: "rgba(237, 137, 54, 0.3)",
    diamond: true
  }
}

const FIRST_YEAR = 2017
const MAIN_STACK = [
  "Java",
  "Spring Boot",
  "React",
  "TypeScript",
  "Node.js",
  "AWS",
  "Angular"
]
const splitStack = text => text.split(/,\s*|\s+(?:and|e|y)\s+/).filter(Boolean)

const Chip = ({ children }) => (
  <Box
    as="span"
    fontSize="10px"
    px={2}
    py="1px"
    borderRadius="full"
    borderWidth="1px"
    borderColor={useColorModeValue("gray.300", "whiteAlpha.300")}
    color="text-muted"
    whiteSpace="nowrap"
  >
    {children}
  </Box>
)

// What a recruiter wants first: how long, how senior, where now, which stack.
const BioOverview = () => {
  const { t } = useT()
  const now = entries.filter(e => e.current && e.type === "work").pop()
  const stat = (value, label) => (
    <Box>
      <Text fontSize="lg" fontWeight="700" color="text-strong" lineHeight="1.2">
        {value}
      </Text>
      <Text fontSize="11px" color="text-muted">
        {label}
      </Text>
    </Box>
  )
  return (
    <Box mb={5}>
      <Flex gap={6} wrap="wrap" mb={3}>
        {stat(`${new Date().getFullYear() - FIRST_YEAR}+`, t("home.bio.years"))}
        {stat(t("home.bio.seniorValue"), t("home.bio.senior"))}
        {stat(
          t(`jobs.${now.job}.role`),
          `${t("home.bio.now")}: ${t(`home.timeline.${now.key}.role`).split(" — ").pop()}`
        )}
      </Flex>
      <Flex gap={1.5} wrap="wrap" align="center">
        <Text fontSize="11px" color="text-muted" mr={1}>
          {t("home.bio.stackTitle")}:
        </Text>
        {MAIN_STACK.map(s => (
          <Chip key={s}>{s}</Chip>
        ))}
      </Flex>
    </Box>
  )
}

// Work steps are circles, education steps are diamonds, so the two differ by
// shape as well as color.
const Marker = ({ type, size, filled = true, ...rest }) => {
  const { color, diamond } = typeConfig[type]
  return (
    <Box
      w={size}
      h={size}
      flexShrink={0}
      bg={filled ? color : "transparent"}
      borderWidth="2px"
      borderColor={color}
      borderRadius={diamond ? "2px" : "full"}
      transform={diamond ? "rotate(45deg) scale(0.85)" : undefined}
      {...rest}
    />
  )
}

const yearOf = (entry, t) =>
  entry.end
    ? `${entry.start}–${entry.end === "present" ? t("home.present") : entry.end}`
    : entry.start

// The career as a level map: one dot per step, from the first job to today.
// The latest step is selected; click a dot (or use the arrows) to see another.
const BioTimeline = () => {
  const borderColor = useColorModeValue("gray.200", "whiteAlpha.200")
  const lineBg = useColorModeValue("gray.300", "whiteAlpha.300")
  const fillBg = useColorModeValue("gray.500", "whiteAlpha.600")
  const cardBg = useColorModeValue("blackAlpha.50", "whiteAlpha.50")
  const { t } = useT()
  const last = entries.length - 1
  const [sel, setSel] = useState(last)
  const [all, setAll] = useState(false)
  const go = i => setSel(Math.max(0, Math.min(last, i)))

  const entry = entries[sel]
  const { badge, color } = typeConfig[entry.type]

  return (
    <Box>
      <BioOverview />
      <Flex
        gap={4}
        mb={6}
        pb={3}
        borderBottom="0.5px solid"
        borderColor={borderColor}
      >
        {Object.keys(typeConfig).map(key => (
          <Flex key={key} align="center" gap={1.5}>
            <Marker type={key} size="9px" />
            <Text fontSize="11px" color="text-muted">
              {t(`home.legend.${key}`)}
            </Text>
          </Flex>
        ))}
      </Flex>

      <Box
        position="relative"
        onKeyDown={e => {
          if (e.key === "ArrowLeft") go(sel - 1)
          if (e.key === "ArrowRight") go(sel + 1)
        }}
      >
        <Box
          position="absolute"
          left="11px"
          right="11px"
          top="50%"
          h="2px"
          mt="-1px"
          bg={lineBg}
        />
        <Box
          position="absolute"
          left="11px"
          top="50%"
          h="2px"
          mt="-1px"
          bg={fillBg}
          w={`calc((100% - 22px) * ${sel / last})`}
          transition="width 0.3s"
        />
        <Flex justify="space-between" position="relative">
          {entries.map((e, i) => {
            const c = typeConfig[e.type]
            const on = i === sel
            return (
              <Box
                as="button"
                key={e.key}
                aria-label={`${yearOf(e, t)}: ${t(`home.timeline.${e.key}.role`)}`}
                aria-pressed={on}
                onClick={() => go(i)}
                w="22px"
                h="22px"
                display="flex"
                alignItems="center"
                justifyContent="center"
                borderRadius="full"
              >
                <Marker
                  type={e.type}
                  size={on ? "14px" : "10px"}
                  filled={i <= sel}
                  boxShadow={on ? `0 0 0 4px ${c.glow}` : "none"}
                  transition="all 0.2s"
                />
              </Box>
            )
          })}
        </Flex>
      </Box>
      <Flex justify="space-between" mt={1} px="2px">
        <Text fontSize="10px" color="text-muted">
          {entries[0].start}
        </Text>
        <Text fontSize="10px" color="text-muted">
          {t("home.present")}
        </Text>
      </Flex>

      <Flex align="center" gap={2} mt={3}>
        <IconButton
          size="sm"
          variant="ghost"
          aria-label="Previous"
          icon={<ChevronLeftIcon />}
          onClick={() => go(sel - 1)}
          isDisabled={sel === 0}
        />
        <Box flex={1} minH="136px" display="flex">
          <AnimatePresence mode="wait">
            <MotionBox
              key={sel}
              flex={1}
              display="flex"
              flexDirection="column"
              p={3}
              borderRadius="lg"
              bg={cardBg}
              borderWidth="1px"
              borderColor={borderColor}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              <Flex align="center" gap={2} mb={1}>
                <Text
                  fontSize="10px"
                  fontWeight="700"
                  letterSpacing="0.08em"
                  color={color}
                >
                  LV {sel + 1}
                </Text>
                <Badge
                  colorScheme={badge}
                  fontSize="9px"
                  borderRadius="full"
                  px={2}
                >
                  {t(`home.legend.${entry.type}`)}
                </Badge>
                <Text fontSize="10px" color="text-muted" ml="auto">
                  {yearOf(entry, t)}
                </Text>
              </Flex>
              <Text
                fontSize="sm"
                fontWeight="500"
                color="text-strong"
                lineHeight="1.4"
              >
                {t(`home.timeline.${entry.key}.role`)}
              </Text>
              <Text fontSize="xs" color="text-muted" mt="1px">
                {t(`home.timeline.${entry.key}.org`)}
              </Text>
              {entry.job && (
                <>
                  <Text fontSize="xs" mt={2}>
                    {t(`jobs.${entry.job}.summary`)}
                  </Text>
                  <Flex gap={1.5} wrap="wrap" mt="auto" pt={2} align="center">
                    {splitStack(t(`jobs.${entry.job}.stack`)).map(s => (
                      <Chip key={s}>{s}</Chip>
                    ))}
                    <Link
                      as={NextLink}
                      href={`/works/${entry.job}`}
                      fontSize="xs"
                      ml="auto"
                    >
                      {t("home.bio.details")} <ChevronRightIcon />
                    </Link>
                  </Flex>
                </>
              )}
            </MotionBox>
          </AnimatePresence>
        </Box>
        <IconButton
          size="sm"
          variant="ghost"
          aria-label="Next"
          icon={<ChevronRightIcon />}
          onClick={() => go(sel + 1)}
          isDisabled={sel === last}
        />
      </Flex>

      <Box textAlign="center" mt={3}>
        <Button size="xs" variant="ghost" onClick={() => setAll(!all)}>
          {t(all ? "home.bio.hideAll" : "home.bio.showAll")}
        </Button>
      </Box>
      {all && (
        <Box mt={2}>
          {entries
            .map((e, i) => [e, i])
            .reverse()
            .map(([e, i]) => (
              <Flex
                as="button"
                key={e.key}
                w="100%"
                textAlign="left"
                gap={3}
                py={1.5}
                px={2}
                borderRadius="md"
                align="baseline"
                bg={i === sel ? cardBg : "transparent"}
                _hover={{ bg: cardBg }}
                onClick={() => setSel(i)}
              >
                <Text
                  fontSize="10px"
                  color="text-muted"
                  w="80px"
                  flexShrink={0}
                >
                  {yearOf(e, t)}
                </Text>
                <Marker type={e.type} size="8px" />
                <Box flex={1}>
                  <Text as="span" fontSize="sm" color="text-strong">
                    {t(`home.timeline.${e.key}.role`)}
                  </Text>
                  <Text as="span" fontSize="xs" color="text-muted">
                    {" · "}
                    {t(`home.timeline.${e.key}.org`)}
                  </Text>
                </Box>
                {e.job && (
                  <Text
                    fontSize="10px"
                    color="text-muted"
                    display={{ base: "none", md: "block" }}
                    textAlign="right"
                  >
                    {t(`jobs.${e.job}.stack`)}
                  </Text>
                )}
              </Flex>
            ))}
        </Box>
      )}
    </Box>
  )
}

const Page = () => {
  const { t, locale } = useT()
  return (
    <Layout>
      <Container>
        <Box
          borderRadius="lg"
          bg={useColorModeValue("whiteAlpha.500", "whiteAlpha.200")}
          p={3}
          mb={6}
          align="center"
        >
          {t("home.greeting")}
        </Box>

        <Box display={{ md: "flex" }}>
          <Box flexGrow={1}>
            <Heading as="h2" variant="page-title">
              Sesisnando Rodrigues
            </Heading>
            <p>({t("home.role")})</p>
          </Box>
          <Box
            flexShrink={0}
            mt={{ base: 4, md: 0 }}
            ml={{ md: 6 }}
            align="center"
          >
            <Image
              borderColor="whiteAlpha.800"
              borderWidth={2}
              borderStyle="solid"
              maxWidth="90px"
              display="inline-block"
              borderRadius="full"
              src="/images/sesisnando.jpeg"
              alt={t("home.photoAlt")}
            />
          </Box>
        </Box>

        <Section delay={0.1}>
          <Heading as="h3" variant="section-title">
            {t("home.profileTitle")}
          </Heading>
          <Paragraph>{t("home.profile")}</Paragraph>
          <Flex justify="center" gap={3} my={4} wrap="wrap">
            <Button
              as={NextLink}
              href="/works"
              rightIcon={<ChevronRightIcon />}
              colorScheme="teal"
            >
              {t("home.portfolioButton")}
            </Button>
            <Button
              as="a"
              href={cvHref(locale)}
              download
              leftIcon={<DownloadIcon />}
              colorScheme="teal"
              variant="outline"
            >
              {t("home.cvButton")}
            </Button>
          </Flex>
        </Section>

        <Section delay={0.2}>
          <Heading as="h3" variant="section-title">
            {t("home.bioTitle")}
          </Heading>
          <BioTimeline />
        </Section>

        <Section delay={0.3}>
          <Heading as="h3" variant="section-title">
            {t("home.loveTitle")}
          </Heading>
          <Paragraph>{t("home.love")}</Paragraph>
        </Section>

        <Section delay={0.3}>
          <Heading as="h3" variant="section-title">
            {t("home.onTheWebTitle")}
          </Heading>
          <List>
            <ListItem>
              <Link href="https://github.com/SesisnandoLRNeto/" target="_blank">
                <Button
                  variant="ghost"
                  colorScheme="teal"
                  leftIcon={<Icon as={IoLogoGithub} />}
                >
                  SesisnandoLRNeto
                </Button>
              </Link>
            </ListItem>
            <ListItem>
              <Link
                href="https://www.linkedin.com/in/sesisnando-rodrigues/"
                target="_blank"
              >
                <Button
                  variant="ghost"
                  colorScheme="teal"
                  leftIcon={<Icon as={IoLogoLinkedin} />}
                >
                  Sesisnando Rodrigues
                </Button>
              </Link>
            </ListItem>
          </List>
        </Section>
      </Container>
    </Layout>
  )
}

export default Page

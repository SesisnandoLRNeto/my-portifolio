import NextLink from "next/link"
import { Heading, Box, Image, Link, Badge } from "@chakra-ui/react"
import { ChevronRightIcon } from "@chakra-ui/icons"
import { useT } from "../libs/i18n"

export const Title = ({ children, parent = "works" }) => {
  const { t } = useT()
  return (
    <Box>
      <Link as={NextLink} href={`/${parent}`}>
        {t(`nav.${parent}`)}
      </Link>

      <span>
        &nbsp;
        <ChevronRightIcon />
        &nbsp;
      </span>
      <Heading display="inline-block" as="h3" fontSize={20} mb={4}>
        {children}
      </Heading>
    </Box>
  )
}

export const WorkImage = ({ src, alt }) => (
  <Box
    w="140px"
    h="140px"
    p={4}
    bg="white"
    borderRadius="12px"
    display="flex"
    alignItems="center"
    justifyContent="center"
  >
    <Image src={src} alt={alt} maxW="100%" maxH="100%" objectFit="contain" />
  </Box>
)

export const Meta = ({ children }) => (
  <Badge colorScheme="green" mr={2}>
    {children}
  </Badge>
)

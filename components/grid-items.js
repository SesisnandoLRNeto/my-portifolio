import NextLink from "next/link"
import Image from "next/image"
import { Box, Text, LinkBox, LinkOverlay } from "@chakra-ui/react"
import { Global } from "@emotion/react"

export const GridItem = ({ children, href, title, thumbnail }) => (
  <Box w="100%" align="center">
    <LinkBox cursor="pointer">
      <Image
        src={thumbnail}
        alt={title}
        className="grid-item-thumbnail"
        placeholder="blur"
        loading="lazy"
        style={{
          width: "100%",
          aspectRatio: "16 / 9",
          objectFit: "cover",
          objectPosition: "top"
        }}
      />
      <LinkOverlay href={href} target="_blank">
        <Text mt={2}>{title}</Text>
      </LinkOverlay>
      <Text fontSize={14}>{children}</Text>
    </LinkBox>
  </Box>
)

export const WorkGridItem = ({ children, id, title, thumbnail }) => (
  <Box w="100%" h="100%" align="center">
    <LinkBox as={NextLink} href={`/works/${id}`} cursor="pointer">
      {/* Same square tile for every logo, whatever its own shape */}
      <Box
        w="100%"
        maxW="200px"
        aspectRatio={1}
        p={4}
        bg="white"
        borderRadius="12px"
        overflow="hidden"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Image
          src={thumbnail}
          alt={title}
          placeholder="blur"
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
      </Box>
      <LinkOverlay as="span">
        <Text mt={2} fontSize={20}>
          {title}
        </Text>
      </LinkOverlay>
      <Text fontSize={14}>{children}</Text>
    </LinkBox>
  </Box>
)

export const GridItemStyle = () => (
  <Global
    styles={`
    .grid-item-thumbnail {
        border-radius: 12px;
    }
    `}
  />
)

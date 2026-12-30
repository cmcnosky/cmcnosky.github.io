"""Regression tests for decorative links and meaningful images."""
import unittest

from check_site import Document, LINK_MARKS


def errors(html):
    page = Document()
    page.feed(html)
    page.close()
    return page.image_errors()


class ImageChecks(unittest.TestCase):
    def test_mark_requires_its_brand_in_the_same_link(self):
        for src, brand in LINK_MARKS.items():
            with self.subTest(src=src):
                mark = f'<img src="{src}" alt="">'
                self.assertFalse(errors(f'<a href="/">{mark}<span>{brand}</span></a>'))
                self.assertFalse(errors(f'<a href="/">{brand}{mark}</a>'))
                self.assertTrue(errors(f'{mark}<a href="/">{brand}</a>'))
                self.assertTrue(errors(f'<a href="/">{brand}</a>{mark}'))
                self.assertTrue(errors(f'<a href="/">{mark}Home</a>'))
                self.assertTrue(errors(f'<a href="/">{mark}</a>{brand}'))
                self.assertTrue(errors(f'<a href="/"><img src="{src}">{brand}</a>'))

    def test_visible_label_can_span_nested_tags(self):
        html = ('<a href="./"><img src="assets/mark.svg" alt="">'
                '<span>Karmma <i>&amp;</i> Kocktails<small>By Teatro</small></span></a>')
        self.assertFalse(errors(html))

    def test_photo_requires_a_source_and_description(self):
        self.assertEqual(len(errors('<img id="large" alt="">')), 2)
        self.assertTrue(errors('<img src=" " alt="A garden">'))
        self.assertTrue(errors('<img src="garden.jpg" alt=" ">'))
        self.assertTrue(errors('<a href="/"><img src="garden.jpg" alt="">Cleargrain</a>'))
        self.assertFalse(errors('<img src="garden.jpg" alt="Rows of roses">'))


if __name__ == "__main__":
    unittest.main()

# When “Pleasant” meets “Smoky haze”

**SkyTavra · Product case study · December 2026**  
[Open the live app](https://skytavra.vercel.app/) · [Technical overview](../README.md)

I built SkyTavra as an API learning project. I defined the scope and weather rules, used OpenCode to implement the app, and published it through GitHub and Vercel. The most useful finding came from trying the finished product on a narrow screen.

<img align="right" src="mobile.jpg" width="245" alt="Mumbai showing Smoky haze alongside a Pleasant weather mood">

## What should a quick weather check tell you?

My working assumption was that someone checking the weather before leaving home wants a quick interpretation, with the option to check the numbers. I chose a single current observation for the first release. Forecasts and saved locations could wait.

The dashboard puts the city, temperature, condition and observation time together. A second layer explains the mood. The API response stays collapsed until someone wants to trace a reading back to its source.

## The Mumbai result

During a live test, Mumbai showed **28.2°C, 44% humidity and 9.7 km/h wind**. Those values met all three criteria for **Pleasant**. The provider also reported **Smoky haze**.

Both labels followed the implementation. The problem was the wording. “Pleasant” could sound like an overall assessment of outdoor conditions. The rule only describes how warm, humid and windy it feels.

My first change would be to rename “Weather mood” to **Thermal comfort** and show the three inputs alongside it. I would keep the provider’s condition prominent. This is a proposed change.

<br clear="right">

## Three product decisions

| Decision | Why it mattered | Trade-off |
| --- | --- | --- |
| Qualify the ten shortcuts with India | A test for Delhi initially returned Delhi, Canada. Including the country resolved the ambiguity. | For other places with the same name, users need to specify the country. |
| Use ordered rules for six moods | Each result can be explained and tested. At 35°C and 75% humidity, Uncomfortable wins over Hot. | Fixed thresholds do not reflect individual preferences. |
| Keep the API key on the server | Visitors can inspect the response without receiving the authenticated request URL. | The server must manage request volume. Its current limits apply separately to each instance. |

## What I verified

The 15 automated mood tests passed. Browser checks on the deployed app covered 320, 390 and 430 pixel widths. At 390 pixels, the Mumbai shortcut loaded, switching units showed 82.7°F, both JSON views opened, and a typed search for London, UK returned the correct country. These were browser simulations. Physical-device testing and user research remain open.

![Delhi desktop view with the observation time and mood explanation](desktop.jpg)

## What I would measure next

I would show the same Mumbai reading to two groups, one with the current label and one with the revised label. I would ask each person what the label tells them and whether it says anything about air quality.

The primary metric would be the share of participants in each group who correctly describe the three inputs and recognise that air quality is excluded. I would also compare median time to find the reported condition. A clearer label should improve comprehension without making the actual condition harder to find.

No adoption or usability results have been collected.

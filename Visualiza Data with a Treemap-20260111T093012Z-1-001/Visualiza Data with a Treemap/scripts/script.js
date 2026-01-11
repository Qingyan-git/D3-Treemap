
const fetchData = async () => {

    const url = "https://cdn.freecodecamp.org/testable-projects-fcc/data/tree_map/kickstarter-funding-data.json"

    try {

        const res = await fetch(url);

        if (!res.ok){
            console.log("Response not ok");
            return
        }

        const json = await res.json();

        drawTreeMap(json);

        return


    }
    catch(error) {
        console.log("Error found : ", error);
        return
    }

};


const drawTreeMap = (data) => {

    const totalHeight = 2000;
    const totalWidth = 2000;
    const padding = 100;

    let svg = d3.select("#container")
                .append("svg")
                .attr("id","svg")
                .attr("height",totalHeight)
                .attr("width",totalWidth);

    let titleContainer = svg.append("g")
                            .attr("id","titleContainer")
                            .attr("transform",`translate(${(totalWidth)/2},${padding})`);
                            // .attr("alignment-baseline","central")

    titleContainer.append("text")
                  .attr("id","title")
                  .attr("text-anchor","middle")
                  .attr("font-size",40)
                  .attr("font-weight","bold")
                  .text("Kickstarter Pledges");

    titleContainer.append("text")
                  .attr("id","description")
                  .attr("transform",`translate(0,40)`)
                  .attr("text-anchor","middle")
                  .attr("font-size",24)
                  .attr("font-weight","thick")
                  .text("Top 100 Most Pledged Kickstarter Campaigns Grouped By Category");

    
    const mapHeight = 1100;
    const mapWidth = 1400;

    const root = d3.hierarchy(data)
                   .sum(d=>d.value)
                   .sort((a,b)=>b.value-a.value);

    console.log(root);

    d3.treemap().size([mapWidth,mapHeight]).padding(1)(root);

    const categories = data.children.map((child)=>child.name);

    console.log(categories);

    const colourPalette = {
        yellow: "#ebce2b",
        purple: "#702c8cBF",
        orange: "#db6917",
        lightBlue: "#96cde6",
        red: "#ba1c30E6",
        buff: "#c0bd7f",
        grey: "#7f7e80",
        green: "#5fa641",
        purplePink: "#d485b2",
        blue: "#4277b6",
        yellowPink: "#df8461",
        violet: "#463397BF",
        orangeYellow: "#e1a11a",
        purpleRed: "#91218cBF",
        greenYellow: "#e8e948",
        yellowGreen: "#92ae31",
        yellowBrown: "#6f340dBF",
        redOrange: "#d32b1e",
        redBrown: "#7e1510BF",
        };

    const colourScheme = d3.scaleOrdinal()
                           .domain(categories)
                           .range(Object.values(colourPalette));
                  

    let mapContainer = svg.append("g")
                          .attr("id","map-container")
                          .attr("transform",`translate(${padding*2},${padding*2})`);

    let tiles = mapContainer.selectAll("g")
                .data(root.leaves())
                .enter()
                .append("g")
                .attr("transform",d=>`translate(${d.x0},${d.y0})`);

    tiles.append("rect")
                .attr("class","tile")
                .attr("width",d=>d.x1-d.x0)
                .attr("height",d=>d.y1-d.y0)
                .attr("data-name",d=>d.data.name)
                .attr("data-category",d=>d.data.category)
                .attr("data-value",d=>d.data.value)
                .attr("fill",d=>colourScheme(d.data.category))
                .attr("stroke","black")
                .attr("stroke-width",0.5);

    tiles.append("foreignObject")
         .attr("width",d=>d.x1-d.x0)
         .attr("height",d=>d.y1-d.y0)
         .append("xhtml:p")
         .style("width","100%")
         .style("height","100%")
         .style("font-size","16px")
         .style("padding","2px")
         .style("overflow","hidden")
         .style("word-wrap","break-word")
         .text(d=>d.data.name);


    const legendIconDimension = 30;
    const legendPaddingX = 180;
    const legendPaddingY = 50;
    const cols = 6;

    let legend = svg.append("g")
                    .attr("id","legend")
                    .attr("transform",`translate(${padding*3.5},${padding*2.3+mapHeight})`);

    let legendItems = legend.selectAll("g")
                            .data(categories)
                            .enter()
                            .append("g")
                            .attr("transform",(d,i)=>{
                                const col=i%cols;
                                const row=Math.floor(i/cols);
                                return `translate(${col*legendPaddingX},${row*legendPaddingY})`
                            });
    
    legendItems.append("rect")
               .attr("class","legend-item")
               .attr("height",legendIconDimension)
               .attr("width",legendIconDimension)
               .attr("fill",d=>colourScheme(d))
               .attr("stroke","black")
               .attr("stroke-width",0.5);

    legendItems.append("text")
               .attr("x",legendIconDimension+10)
               .attr("y",legendIconDimension/2)
               .attr("text-anchor","start")
               .attr("font-size",16)
               .text(d=>d);


    const tooltipHeight = 90;
    const tooltipWidth = 500;

    let tooltip = svg.append("g")
                     .attr("id", "tooltip")
                     .style("opacity", 0);

    tooltip.append("rect")
           .attr("width", tooltipWidth)
           .attr("height", tooltipHeight)
           .attr("fill", "#FFFDD0")
           .attr("stroke", "black")
           .attr("stroke-width", 1);

    let tooltipText = tooltip.append("text")
                             .attr("x", 10)
                             .style("font-size", "12px")
                             .style("font-family", "Arial")
                             .style("font-size",16)
                             .style("fill", "black");


    tooltipText.append("tspan")
               .attr("id", "line1")  
               .attr("x", 10)
               .attr("y", 20);

    tooltipText.append("tspan")
               .attr("id", "line2")  
               .attr("x", 10)
               .attr("y", 50);
    
    tooltipText.append("tspan")
               .attr("id", "line3")  
               .attr("x", 10)
               .attr("y", 80);

    tiles.on("mouseover", (event, d) => {
        
        const [x, y] = d3.pointer(event, svg.node());

        tooltip.attr("data-value",d.data.value)
               .attr("transform",`translate(${x+10},${y-50})`)
               .style("opacity",0.9);

        d3.select("#line1").text(`Name: ${d.data.name}`);
        d3.select("#line2").text(`Category: ${d.data.category}`);
        d3.select("#line3").text(`Value: ${d.data.value}`);
        
    });

    tiles.on("mousemove",(event)=>{
        const [x, y] = d3.pointer(event, svg.node());
        tooltip.attr("transform",`translate(${x+10},${y-100})`);
    });

    tiles.on("mouseout",(()=>{
        tooltip.style("opacity",0);
    }));


};



fetchData()







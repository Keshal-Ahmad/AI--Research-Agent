from langchain.agents import create_agent
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from tools import web_search,scrape_web
import os
from dotenv import load_dotenv
load_dotenv()

llm=ChatGoogleGenerativeAI(model="gemini-3.1-flash-lite",temperature=0.5)

#First Agents
def build_search_agent():
    return create_agent(
        model=llm,
        tools=[web_search]
    )

#Second Agents
def build_reader_agent():
    return create_agent(
        model=llm,
        tools=[scrape_web]
        )

#Writer Chain
writer_prompt=ChatPromptTemplate.from_messages([
    ("system","You are an expert researcher wiiter.Write clear,structure and insightful report"),
    ("human",""" write a detailed research report on the topic below .
     Topic:{topic}
     Research Gathered :
     {research}

     Structure the report as:
     -Introduction
     -key findings(minimum 3 well-explained points)
     -conclusion
     -Sources(List all URLs Found in the research)

     Be detailed,factual and professional.
     """)
    
])

writer_chain=writer_prompt|llm|StrOutputParser()

#critic prompt

critic_prompt=ChatPromptTemplate.from_messages([
    ("system","you are sharp and constructive research critic .Be honest and specific"),
    ("human","""review the research and report below and evaluate it strictly.
     Report:{report}
     Respond in the exact format :
     score:x/10
     strength:
     -------
     Areas to improve :
     -------
     One line verdict: """)
])

critic_chain=critic_prompt|llm|StrOutputParser()
